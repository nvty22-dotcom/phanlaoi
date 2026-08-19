/**
 * ==========================================
 * BÉ PHÂN LOẠI RÁC - Google Apps Script (phiên bản tối ưu)
 * ĐÃ SỬA LỖI: TypeError: Cannot read properties of undefined (reading 'parameter')
 * ==========================================
 * 
 * HƯỚNG DẪN DEPLOY ĐÚNG:
 * 1. Mở Google Sheets → Extensions → Apps Script
 * 2. Copy toàn bộ code vào file Code.gs (xóa cũ)
 * 3. Click Deploy → New deployment
 * 4. Chọn type: Web app
 * 5. Execute as: ME (email của bạn)
 * 6. Who has access: ANYONE (Quan trọng!)
 * 7. Click Deploy → Copy URL Web App
 * 8. Paste URL vào mục "Google Sheet" trong Admin Modal
 * ==========================================
 */

// ========== GLOBAL CONFIG ==========
var CONFIG = {
  SHEET_QUESTIONS: 'Cau_Hoi',
  SHEET_STUDENTS: 'Hoc_Sinh',
  SHEET_SCORES: 'Lich_Su_Diem',
  SHEET_SETTINGS: 'Cai_Dat',
  MAX_HISTORY_ROWS: 200
};

// ========== doGet - XỬ LÝ CORS ĐÚNG CÁCH ==========
function doGet(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    // Kiểm tra e tồn tại và có parameters
    var params = {};
    if (e && e.parameter) {
      params = e.parameter;
    } else if (e && e.parameters) {
      params = e.parameters;
    }
    
    var action = params.action || 'getData';
    Logger.log('doGet action=' + action);
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'test') {
      // Test kết nối cơ bản
      output.setContent(JSON.stringify({
        success: true,
        spreadsheetName: ss.getName(),
        spreadsheetId: ss.getId(),
        timestamp: new Date().toISOString(),
        message: 'Kết nối thành công! Bạn có thể sử dụng URL này.'
      }));
      
    } else if (action === 'getData' || action === 'fetch') {
      // Lấy toàn bộ dữ liệu
      var data = {
        success: true,
        timestamp: new Date().toISOString(),
        questions: fetchSheetData(ss, CONFIG.SHEET_QUESTIONS),
        students: fetchSheetData(ss, CONFIG.SHEET_STUDENTS),
        settings: fetchSettings(ss, CONFIG.SHEET_SETTINGS),
        topScores: fetchTopScores(ss, CONFIG.SHEET_SCORES, 10),
        allScores: fetchSheetData(ss, CONFIG.SHEET_SCORES)
      };
      output.setContent(JSON.stringify(data));
      
    } else if (action === 'scores') {
      // Chỉ lấy điểm số
      var scores = fetchSheetData(ss, CONFIG.SHEET_SCORES);
      var top = fetchTopScores(ss, CONFIG.SHEET_SCORES, 50);
      output.setContent(JSON.stringify({
        success: true,
        scores: scores,
        topScores: top
      }));
      
    } else if (action === 'scores:add') {
      // Thêm điểm (GET param version cho test)
      var scoreData = {
        name: params.name || 'Ẩn danh',
        avatar: params.avatar || '🐻',
        stars: Number(params.stars) || 0,
        score: Number(params.score) || 0,
        combo: Number(params.combo) || 0,
        total: Number(params.total) || 5,
        correct: Number(params.correct) || 0,
        topic: params.topic || 'Bé Phân Loại Rác'
      };
      addScore(ss, scoreData);
      output.setContent(JSON.stringify({ success: true, message: 'Đã thêm điểm' }));
      
    } else {
      output.setContent(JSON.stringify({
        success: false,
        error: 'Action không hợp lệ: ' + action,
        availableActions: ['test', 'getData', 'fetch', 'scores', 'scores:add']
      }));
    }
    
  } catch(err) {
    Logger.log('doGet ERROR: ' + err.toString());
    Logger.log('Stack: ' + err.stack);
    output.setContent(JSON.stringify({
      success: false,
      error: err.toString(),
      message: err.message
    }));
  }
  
  return output;
}

// ========== doPost - XỬ LÝ POST ĐÚNG CÁCH ==========
function doPost(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    var raw = {};
    
    // Parse body an toàn
    if (e && e.postData && e.postData.contents) {
      try {
        raw = JSON.parse(e.postData.contents);
      } catch(parseErr) {
        Logger.log('doPost parse error: ' + parseErr.toString());
        raw = {};
      }
    }
    
    var action = raw.action || 'unknown';
    Logger.log('doPost action=' + action + ', keys=' + Object.keys(raw).join(','));
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // --- Action: Lưu điểm số ---
    if (action === 'saveScore' || action === 'push_scores' || action === 'add_score') {
      var scoreData = {
        name: raw.name || raw.studentName || 'Ẩn danh',
        avatar: raw.avatar || '🐻',
        stars: Number(raw.stars) || Number(raw.starCount) || 0,
        score: Number(raw.score) || 0,
        combo: Number(raw.combo) || Number(raw.maxCombo) || 0,
        total: Number(raw.total) || Number(raw.totalQuestions) || 5,
        correct: Number(raw.correct) || Number(raw.correctCount) || 0,
        wrong: Number(raw.wrong) || Number(raw.wrongAttempts) || 0,
        time: Number(raw.time) || Number(raw.timeSpent) || 0,
        topic: raw.topic || 'Bé Phân Loại Rác',
        date: raw.date || new Date().toLocaleString('vi-VN')
      };
      addScore(ss, scoreData);
      output.setContent(JSON.stringify({ 
        success: true, 
        message: 'Đã lưu điểm: ' + scoreData.name + ' - ' + scoreData.stars + ' sao' 
      }));
    }
    
    // --- Action: Đồng bộ tất cả ---
    else if (action === 'syncAll' || action === 'push_all' || action === 'sync') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      if (raw.students) syncStudents(ss, raw.students);
      if (raw.settings) syncSettings(ss, raw.settings);
      output.setContent(JSON.stringify({ 
        success: true, 
        message: 'Đã đồng bộ: ' + 
          (raw.questions ? raw.questions.length + ' câu hỏi, ' : '') +
          (raw.students ? raw.students.length + ' học sinh, ' : '') +
          (raw.settings ? 'cài đặt' : '')
      }));
    }
    
    // --- Action: Đồng bộ riêng câu hỏi ---
    else if (action === 'sync_questions') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      output.setContent(JSON.stringify({ success: true, message: 'Đã đồng bộ câu hỏi' }));
    }
    
    // --- Action: Đồng bộ riêng học sinh ---
    else if (action === 'sync_students') {
      if (raw.students) syncStudents(ss, raw.students);
      output.setContent(JSON.stringify({ success: true, message: 'Đã đồng bộ học sinh' }));
    }
    
    // --- Action: Xóa điểm ---
    else if (action === 'clearScores' || action === 'delete_all_scores') {
      clearScores(ss);
      output.setContent(JSON.stringify({ success: true, message: 'Đã xóa tất cả điểm số' }));
    }
    
    // --- Action: Xóa 1 điểm ---
    else if (action === 'deleteScore') {
      deleteScore(ss, raw.id || raw.index);
      output.setContent(JSON.stringify({ success: true, message: 'Đã xóa điểm' }));
    }
    
    else {
      output.setContent(JSON.stringify({
        success: false,
        error: 'Action không hợp lệ: ' + action,
        available: ['saveScore', 'syncAll', 'sync_questions', 'sync_students', 'clearScores', 'deleteScore']
      }));
    }
    
  } catch(err) {
    Logger.log('doPost ERROR: ' + err.toString());
    Logger.log('Stack: ' + err.stack);
    output.setContent(JSON.stringify({
      success: false,
      error: err.toString(),
      message: err.message
    }));
  }
  
  return output;
}

// ============================================================
// DATA OPERATIONS
// ============================================================

/**
 * Thêm 1 lượt chơi vào bảng điểm
 */
function addScore(ss, data) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_SCORES, [
    'Thời gian', 'Tên', 'Avatar', 'Sao', 'Điểm', 'Combo', 
    'Đúng', 'Tổng', 'Sai', 'Thời gian(s)', 'Chủ đề', 'Ngày'
  ]);
  
  var now = new Date();
  sheet.appendRow([
    now.toLocaleString('vi-VN'),
    String(data.name || 'Ẩn danh'),
    String(data.avatar || '🐻'),
    Number(data.stars) || 0,
    Number(data.score) || 0,
    Number(data.combo) || 0,
    Number(data.correct) || 0,
    Number(data.total) || 5,
    Number(data.wrong) || 0,
    Number(data.time) || 0,
    String(data.topic || 'Bé Phân Loại Rác'),
    now.toLocaleDateString('vi-VN')
  ]);
  
  // Giới hạn dòng
  trimSheet(sheet, CONFIG.MAX_HISTORY_ROWS);
  
  Logger.log('Đã lưu điểm: ' + data.name + ' | ' + (data.stars||0) + ' sao');
}

/**
 * Đồng bộ danh sách câu hỏi
 */
function syncQuestions(ss, questions) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_QUESTIONS, [
    'id', 'Nội dung', 'Ảnh', 'Emoji', 
    'A', 'B', 'C', 'D', 'Đáp án', 'Giải thích'
  ]);
  
  questions.forEach(function(q) {
    var opts = q.options || [];
    sheet.appendRow([
      q.id || '',
      q.content || q.question || '',
      q.image || '',
      q.emoji || '♻️',
      opts[0] || '',
      opts[1] || '',
      opts[2] || '',
      opts[3] || '',
      q.correct || 'A',
      q.explanation || q.explain || ''
    ]);
  });
  
  Logger.log('Đã sync ' + questions.length + ' câu hỏi');
}

/**
 * Đồng bộ danh sách học sinh
 */
function syncStudents(ss, students) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_STUDENTS, ['id', 'Tên', 'Avatar']);
  
  students.forEach(function(s) {
    sheet.appendRow([s.id || '', s.name || '', s.avatar || '🐻']);
  });
  
  Logger.log('Đã sync ' + students.length + ' học sinh');
}

/**
 * Đồng bộ cài đặt
 */
function syncSettings(ss, settings) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_SETTINGS, ['key', 'value']);
  
  for (var key in settings) {
    if (settings.hasOwnProperty(key)) {
      sheet.appendRow([key, settings[key]]);
    }
  }
  
  Logger.log('Đã sync cài đặt');
}

/**
 * Xóa tất cả điểm số (giữ header)
 */
function clearScores(ss) {
  var sheet = ss.getSheetByName(CONFIG.SHEET_SCORES);
  if (sheet && sheet.getLastRow() > 1) {
    sheet.clearContents();
    sheet.appendRow(['Thời gian', 'Tên', 'Avatar', 'Sao', 'Điểm', 'Combo', 'Đúng', 'Tổng', 'Sai', 'Thời gian(s)', 'Chủ đề', 'Ngày']);
  }
  Logger.log('Đã xóa tất cả điểm số');
}

/**
 * Xóa 1 dòng điểm theo index (1-based, không tính header)
 */
function deleteScore(ss, rowIndex) {
  var sheet = ss.getSheetByName(CONFIG.SHEET_SCORES);
  if (sheet && rowIndex > 0 && rowIndex <= sheet.getLastRow()) {
    sheet.deleteRow(rowIndex + 1); // +1 vì header ở row 1
    Logger.log('Đã xóa dòng ' + rowIndex);
  }
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function getOrCreateSheet(ss, name, defaultHeaders) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (defaultHeaders) {
      sheet.appendRow(defaultHeaders);
    }
    Logger.log('Tạo sheet mới: ' + name);
  }
  return sheet;
}

function fetchSheetData(ss, sheetName) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) return [];
    
    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var result = [];
    
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      var obj = {};
      for (var j = 0; j < headers.length; j++) {
        obj[headers[j]] = row[j];
      }
      result.push(obj);
    }
    return result;
  } catch(err) {
    Logger.log('fetchSheetData error ' + sheetName + ': ' + err.toString());
    return [];
  }
}

function fetchTopScores(ss, sheetName, limit) {
  var all = fetchSheetData(ss, sheetName);
  if (all.length === 0) return [];
  
  // Sắp xếp theo sao giảm dần, rồi điểm giảm dần
  all.sort(function(a, b) {
    var sa = (Number(a.Sao) || 0) * 100 + (Number(a.Combo) || 0);
    var sb = (Number(b.Sao) || 0) * 100 + (Number(b.Combo) || 0);
    return sb - sa;
  });
  
  return all.slice(0, limit);
}

function fetchSettings(ss, sheetName) {
  var data = fetchSheetData(ss, sheetName);
  var settings = {};
  data.forEach(function(row) {
    if (row.key) settings[String(row.key)] = row.value;
  });
  return settings;
}

function trimSheet(sheet, maxRows) {
  var lastRow = sheet.getLastRow();
  if (lastRow > maxRows + 1) { // +1 vì có header
    sheet.deleteRows(2, lastRow - maxRows - 1);
    Logger.log('Đã xóa ' + (lastRow - maxRows - 1) + ' dòng dư');
  }
}

// ========== ON_EDIT Trigger (tùy chọn) ==========
function onEdit(e) {
  // Tự động cập nhật timestamp khi có thay đổi
  var sheet = e.source.getActiveSheet();
  if (sheet.getName() === CONFIG.SHEET_SCORES) {
    var range = e.range;
    if (range.getColumn() === 1 && range.getRow() > 1) {
      // Column A là Thời gian, tự động cập nhật
      range.setValue(new Date().toLocaleString('vi-VN'));
    }
  }
}

// ========== TEST FUNCTION (gọi từ menu) ==========
function testConnection() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var result = {
    success: true,
    spreadsheetName: ss.getName(),
    spreadsheetId: ss.getId(),
    sheets: ss.getSheets().map(function(s){ return s.getName(); }),
    timestamp: new Date().toLocaleString('vi-VN'),
    message: 'Test thành công! Hãy deploy lại Web App để dùng.'
  };
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}
