/**
 * ==========================================
 * BÉ PHÂN LOẠI RÁC - Google Apps Script
 * Backend cho Bảng Xếp Hạng & Đồng Bộ Dữ Liệu
 * ==========================================
 */

// ---------- CONFIG ----------
var APP_NAME = 'BéPhânLoạiRác';
var MAX_SCORES_TO_KEEP = 100; // Giới hạn lưu điểm trên Sheet

// ---------- doGet: Đọc dữ liệu ----------
function doGet(e) {
  // Xử lý CORS - cho phép mọi domain gọi đến
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var params = (e && e.parameters) ? e.parameters : {};
    var action = params.action || 'getData';

    Logger.log('[doGet] Action: ' + action + ', params: ' + JSON.stringify(params));

    if (action === 'getData' || action === 'fetch') {
      var data = {
        success: true,
        timestamp: new Date().toISOString(),
        questions: getSheetData(ss, 'Cau_Hoi'),
        students: getSheetData(ss, 'Hoc_Sinh'),
        settings: getSettings(ss, 'Cai_Dat'),
        topScores: getTopScores(ss, 'Lich_Su_Diem', 10)
      };
      output.setContent(JSON.stringify(data));
    } else if (action === 'test') {
      // Test kết nối
      output.setContent(JSON.stringify({
        success: true,
        message: 'Kết nối thành công!',
        spreadsheetId: ss.getId(),
        spreadsheetUrl: ss.getUrl(),
        timestamp: new Date().toLocaleString('vi-VN')
      }));
    } else {
      output.setContent(JSON.stringify({ success: false, error: 'Action không hợp lệ: ' + action }));
    }

  } catch(err) {
    Logger.log('[doGet] ERROR: ' + err.message + ' | Stack: ' + err.stack);
    output.setContent(JSON.stringify({ success: false, error: err.message, stack: err.stack }));
  }

  return output;
}

// ---------- doPost: Ghi/Sửa dữ liệu ----------
function doPost(e) {
  // Xử lý CORS
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // Parse body an toàn
    var raw = {};
    if (e && e.postData && e.postData.contents) {
      try {
        raw = JSON.parse(e.postData.contents);
      } catch(parseErr) {
        Logger.log('[doPost] Parse error: ' + parseErr.message);
        raw = {};
      }
    }

    var action = raw.action || 'saveScore';
    Logger.log('[doPost] Action: ' + action);

    // 1. Lưu điểm số
    if (action === 'saveScore' || action === 'push_scores') {
      saveScoreToSheet(ss, raw);
      output.setContent(JSON.stringify({
        success: true,
        message: 'Đã cập nhật Bảng Xếp Hạng'
      }));
    }

    // 2. Đồng bộ câu hỏi và học sinh
    else if (action === 'syncAll' || action === 'push_all') {
      if (raw.questions) saveQuestionsToSheet(ss, 'Cau_Hoi', raw.questions);
      if (raw.students) saveStudentsToSheet(ss, 'Hoc_Sinh', raw.students);
      if (raw.settings) saveSettingsToSheet(ss, 'Cai_Dat', raw.settings);
      output.setContent(JSON.stringify({ success: true, message: 'Đã đồng bộ lên Sheet' }));
    }

    // 3. Sync scores batch
    else if (action === 'push_scores') {
      if (Array.isArray(raw.data)) {
        raw.data.forEach(function(score) { saveScoreToSheet(ss, score); });
      } else {
        saveScoreToSheet(ss, raw);
      }
      output.setContent(JSON.stringify({ success: true, message: 'Đã đẩy ' + (Array.isArray(raw.data)?raw.data.length:1) + ' điểm số' }));
    }

    // 4. Xóa điểm
    else if (action === 'clearScores') {
      var sheet = ss.getSheetByName('Lich_Su_Diem');
      if (sheet) {
        sheet.clearContents();
        sheet.appendRow(['Thời gian', 'Tên học sinh', 'Số sao', 'Điểm', 'Combo', 'Tổng câu', 'Số lần sai', 'Chủ đề', 'Ngày']);
      }
      output.setContent(JSON.stringify({ success: true, message: 'Đã xóa tất cả điểm số' }));
    }

    else {
      output.setContent(JSON.stringify({ success: false, error: 'Action không hợp lệ: ' + action }));
    }

  } catch(err) {
    Logger.log('[doPost] ERROR: ' + err.message + ' | Stack: ' + err.stack);
    output.setContent(JSON.stringify({ success: false, error: err.message, stack: err.stack }));
  }

  return output;
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Đọc toàn bộ dữ liệu từ sheet (bỏ hàng tiêu đề)
 */
function getSheetData(ss, sheetName) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) return [];
    var rows = sheet.getDataRange().getValues();
    var headers = rows[0];
    var list = [];
    for (var i = 1; i < rows.length; i++) {
      var obj = {};
      for (var j = 0; j < headers.length; j++) {
        obj[headers[j]] = rows[i][j];
      }
      list.push(obj);
    }
    return list;
  } catch(err) {
    Logger.log('[getSheetData] Error ' + sheetName + ': ' + err.message);
    return [];
  }
}

/**
 * Lấy top điểm số cao nhất
 */
function getTopScores(ss, sheetName, limit) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) return [];
    var rows = sheet.getDataRange().getValues();
    var list = [];
    for (var i = 1; i < rows.length; i++) {
      list.push({
        time: rows[i][0],
        name: rows[i][1],
        stars: Number(rows[i][2]) || 0,
        comboScore: Number(rows[i][3]) || 0,
        total: Number(rows[i][4]) || 0,
        wrong: Number(rows[i][5]) || 0,
        topic: rows[i][6] || ''
      });
    }
    // Sắp xếp: sao trước, điểm combo sau, thời gian sớm hơn ưu tiên
    list.sort(function(a, b){
      var scoreA = a.stars * 100 + a.comboScore;
      var scoreB = b.stars * 100 + b.comboScore;
      return scoreB - scoreA;
    });
    return list.slice(0, limit || 10);
  } catch(err) {
    Logger.log('[getTopScores] Error: ' + err.message);
    return [];
  }
}

/**
 * Đọc cài đặt từ sheet (key-value ở cột A và B)
 */
function getSettings(ss, sheetName) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) return {};
    var rows = sheet.getDataRange().getValues();
    var settings = {};
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0]) settings[String(rows[i][0])] = rows[i][1];
    }
    return settings;
  } catch(err) {
    Logger.log('[getSettings] Error: ' + err.message);
    return {};
  }
}

/**
 * Lưu một lượt chơi vào Lich_Su_Diem
 */
function saveScoreToSheet(ss, raw) {
  try {
    var sheet = ss.getSheetByName('Lich_Su_Diem');
    if (!sheet) sheet = ss.insertSheet('Lich_Su_Diem');

    // Tạo header nếu chưa có
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Thời gian', 'Tên học sinh', 'Số sao', 'Điểm', 'Combo', 'Tổng câu', 'Số lần sai', 'Chủ đề', 'Ngày']);
    }

    // Đảm bảo raw có đủ field
    var entry = {
      time: new Date().toLocaleString('vi-VN'),
      name: raw.name || 'Ẩn danh',
      avatar: raw.avatar || '🐻',
      stars: Number(raw.stars) || 0,
      score: Number(raw.score) || 0,
      combo: Number(raw.combo) || 0,
      correct: Number(raw.correct) || 0,
      total: Number(raw.total) || 5,
      wrong: Number(raw.wrongAttempts) || 0,
      timeSpent: Number(raw.time) || 0,
      topic: raw.topic || 'Bé Phân Loại Rác',
      date: raw.date || new Date().toLocaleDateString('vi-VN')
    };

    sheet.appendRow([
      entry.time,
      entry.name,
      entry.stars,
      entry.score,
      entry.combo,
      entry.total,
      entry.wrong,
      entry.topic,
      entry.date
    ]);

    // Giới hạn số dòng để tránh tràn sheet
    trimSheetRows(sheet, MAX_SCORES_TO_KEEP);

    Logger.log('[saveScore] Đã lưu: ' + entry.name + ' - ' + entry.stars + ' sao');
  } catch(err) {
    Logger.log('[saveScore] ERROR: ' + err.message);
    throw err;
  }
}

/**
 * Đồng bộ câu hỏi lên sheet
 */
function saveQuestionsToSheet(ss, sheetName, questions) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) sheet = ss.insertSheet(sheetName);
    sheet.clearContents();
    sheet.appendRow(['id', 'question', 'image', 'emoji', 'opt1', 'opt2', 'opt3', 'opt4', 'correct', 'explanation']);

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
        q.explanation || ''
      ]);
    });

    Logger.log('[saveQuestions] Đã sync ' + questions.length + ' câu hỏi');
  } catch(err) {
    Logger.log('[saveQuestions] ERROR: ' + err.message);
  }
}

/**
 * Đồng bộ học sinh lên sheet
 */
function saveStudentsToSheet(ss, sheetName, students) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) sheet = ss.insertSheet(sheetName);
    sheet.clearContents();
    sheet.appendRow(['id', 'name', 'avatar']);

    students.forEach(function(s) {
      sheet.appendRow([s.id || '', s.name || '', s.avatar || '🐻']);
    });

    Logger.log('[saveStudents] Đã sync ' + students.length + ' học sinh');
  } catch(err) {
    Logger.log('[saveStudents] ERROR: ' + err.message);
  }
}

/**
 * Đồng bộ cài đặt lên sheet
 */
function saveSettingsToSheet(ss, sheetName, settings) {
  try {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) sheet = ss.insertSheet(sheetName);
    sheet.clearContents();
    sheet.appendRow(['key', 'value']);

    for (var key in settings) {
      if (settings.hasOwnProperty(key)) {
        sheet.appendRow([key, settings[key]]);
      }
    }

    Logger.log('[saveSettings] Đã sync cài đặt');
  } catch(err) {
    Logger.log('[saveSettings] ERROR: ' + err.message);
  }
}

/**
 * Xóa các dòng dư thừa giữ lại giới hạn N dòng cuối (kể cả header)
 */
function trimSheetRows(sheet, maxRows) {
  try {
    var lastRow = sheet.getLastRow();
    if (lastRow > maxRows + 1) {
      sheet.deleteRows(2, lastRow - maxRows - 1); //Giữ header ở row 1
      Logger.log('[trimSheet] Đã xóa ' + (lastRow - maxRows - 1) + ' dòng dư');
    }
  } catch(err) {
    Logger.log('[trimSheet] ERROR: ' + err.message);
  }
}
