# 🔧 Sửa Lỗi Google Apps Script - BE PASTE CODE NÀY VÀO APPS SCRIPT

## ⚡ HƯỚNG DẪN NHANH (3 PHÚT)

### Bước 1: Mở Google Sheets
1. Mở Google Sheet bạn muốn kết nối
2. Menu **Extensions** → **Apps Script**

### Bước 2: Xóa Code Cũ
1. Chọn tất cả code cũ (Ctrl+A)
2. Xóa (Delete)

### Bước 3: Paste Code Mới
Copy toàn bộ code dưới đây và paste vào:

```javascript
/**
 * BÉ PHÂN LOẠI RÁC - Google Apps Script (FIXED v2.0)
 * 
 * HƯỚNG DẪN DEPLOY ĐÚNG:
 * 1. File → Save (Ctrl+S)
 * 2. Deploy → Manage deployments
 * 3. Click "New deployment" (góc dưới trái)
 * 4. Configure:
 *    - Type: Web app
 *    - Description: Version 2 - Fixed CORS
 *    - Execute as: Me
 *    - Who has access: Anyone ⭐ QUAN TRỌNG
 * 5. Click "Deploy"
 * 6. Copy URL Web App → paste vào game Admin panel
 */

var CONFIG = {
  SHEET_QUESTIONS: 'Cau_Hoi',
  SHEET_STUDENTS: 'Hoc_Sinh', 
  SHEET_SCORES: 'Lich_Su_Diem',
  SHEET_SETTINGS: 'Cai_Dat',
  MAX_HISTORY_ROWS: 200
};

// ============================================================
// doGet - Xử lý GET requests (lấy dữ liệu)
// ============================================================
function doGet(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    // FIX: Kiểm tra e tồn tại trước khi truy cập
    var params = {};
    if (e && e.parameter) {
      params = e.parameter;
    } else if (e && e.parameters) {
      params = e.parameters;
    }
    
    var action = params.action || 'getData';
    Logger.log('[doGet] Action: ' + action);
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Test connection
    if (action === 'test') {
      output.setContent(JSON.stringify({
        success: true,
        spreadsheetName: ss.getName(),
        spreadsheetId: ss.getId(),
        timestamp: new Date().toISOString(),
        message: 'Kết nối thành công! Web App đang hoạt động.'
      }));
      
    // Get all data
    } else if (action === 'getData' || action === 'fetch') {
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
      
    // Get scores only
    } else if (action === 'scores') {
      var scores = fetchSheetData(ss, CONFIG.SHEET_SCORES);
      var top = fetchTopScores(ss, CONFIG.SHEET_SCORES, 50);
      output.setContent(JSON.stringify({
        success: true,
        scores: scores,
        topScores: top
      }));
      
    } else {
      output.setContent(JSON.stringify({
        success: false,
        error: 'Action không hợp lệ: ' + action,
        availableActions: ['test', 'getData', 'fetch', 'scores']
      }));
    }
    
  } catch(err) {
    Logger.log('[doGet] ERROR: ' + err.toString());
    output.setContent(JSON.stringify({
      success: false,
      error: err.toString(),
      message: err.message
    }));
  }
  
  return output;
}

// ============================================================
// doPost - Xử lý POST requests (ghi/sửa dữ liệu)
// ============================================================
function doPost(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    var raw = {};
    
    // FIX: Parse body an toàn
    if (e && e.postData && e.postData.contents) {
      try {
        raw = JSON.parse(e.postData.contents);
      } catch(parseErr) {
        Logger.log('[doPost] Parse error: ' + parseErr.toString());
        raw = {};
      }
    }
    
    var action = raw.action || 'unknown';
    Logger.log('[doPost] Action: ' + action);
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // 1. Lưu điểm số
    if (action === 'saveScore' || action === 'push_scores' || action === 'add_score') {
      addScore(ss, raw);
      output.setContent(JSON.stringify({ 
        success: true, 
        message: 'Đã lưu điểm: ' + (raw.name || 'Ẩn danh') 
      }));
    }
    
    // 2. Đồng bộ tất cả
    else if (action === 'syncAll' || action === 'push_all' || action === 'sync') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      if (raw.students) syncStudents(ss, raw.students);
      if (raw.settings) syncSettings(ss, raw.settings);
      output.setContent(JSON.stringify({ 
        success: true, 
        message: 'Đã đồng bộ dữ liệu lên Google Sheet' 
      }));
    }
    
    // 3. Đồng bộ riêng câu hỏi
    else if (action === 'sync_questions') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    // 4. Đồng bộ riêng học sinh
    else if (action === 'sync_students') {
      if (raw.students) syncStudents(ss, raw.students);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    // 5. Xóa điểm
    else if (action === 'clearScores' || action === 'delete_all_scores') {
      clearScores(ss);
      output.setContent(JSON.stringify({ success: true, message: 'Đã xóa tất cả điểm số' }));
    }
    
    // 6. Xóa 1 điểm
    else if (action === 'deleteScore') {
      deleteScore(ss, raw.id || raw.index);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    else {
      output.setContent(JSON.stringify({
        success: false,
        error: 'Action không hợp lệ: ' + action,
        available: ['saveScore', 'syncAll', 'sync_questions', 'sync_students', 'clearScores']
      }));
    }
    
  } catch(err) {
    Logger.log('[doPost] ERROR: ' + err.toString());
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
    String(data.name || data.studentName || 'Ẩn danh'),
    String(data.avatar || '🐻'),
    Number(data.stars) || Number(data.starCount) || 0,
    Number(data.score) || 0,
    Number(data.combo) || Number(data.maxCombo) || 0,
    Number(data.correct) || Number(data.correctCount) || 0,
    Number(data.total) || Number(data.totalQuestions) || 5,
    Number(data.wrong) || Number(data.wrongAttempts) || 0,
    Number(data.time) || Number(data.timeSpent) || 0,
    String(data.topic || 'Bé Phân Loại Rác'),
    now.toLocaleDateString('vi-VN')
  ]);
  
  // Giới hạn dòng để tránh tràn sheet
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
  
  // Xóa dữ liệu cũ (giữ header)
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
  }
  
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
  
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
  }
  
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
  
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
  }
  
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
 * Xóa 1 dòng điểm theo id hoặc index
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

/**
 * Lấy sheet, tạo mới nếu chưa có
 */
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

/**
 * Đọc toàn bộ dữ liệu từ sheet
 */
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

/**
 * Lấy top điểm số cao nhất
 */
function fetchTopScores(ss, sheetName, limit) {
  var all = fetchSheetData(ss, sheetName);
  if (all.length === 0) return [];
  
  all.sort(function(a, b) {
    var scoreA = (Number(a.Sao) || 0) * 100 + (Number(a.Combo) || 0);
    var scoreB = (Number(b.Sao) || 0) * 100 + (Number(b.Combo) || 0);
    return scoreB - scoreA;
  });
  
  return all.slice(0, limit);
}

/**
 * Đọc cài đặt từ sheet (dạng key-value)
 */
function fetchSettings(ss, sheetName) {
  var data = fetchSheetData(ss, sheetName);
  var settings = {};
  data.forEach(function(row) {
    if (row.key) settings[String(row.key)] = row.value;
  });
  return settings;
}

/**
 * Giới hạn số dòng trong sheet
 */
function trimSheet(sheet, maxRows) {
  try {
    var lastRow = sheet.getLastRow();
    if (lastRow > maxRows + 1) { // +1 vì có header
      sheet.deleteRows(2, lastRow - maxRows - 1);
      Logger.log('Đã xóa ' + (lastRow - maxRows - 1) + ' dòng dư');
    }
  } catch(err) {
    Logger.log('trimSheet error: ' + err.toString());
  }
}

// ============================================================
// TEST FUNCTIONS (gọi từ menu hoặc URL)
// ============================================================

/**
 * Test connection
 */
function testConnection() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return {
    success: true,
    spreadsheetName: ss.getName(),
    spreadsheetId: ss.getId(),
    sheets: ss.getSheets().map(function(s){ return s.getName(); }),
    timestamp: new Date().toLocaleString('vi-VN')
  };
}

/**
 * On install trigger (chạy 1 lần khi setup)
 */
function onInstall() {
  onOpen();
}

/**
 * Custom menu khi mở sheet
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🎮 Bé Phân Loại Rác')
    .addItem('🧪 Test Connection', 'testConnection')
    .addItem('📋 View Sheets', 'showSheetList')
    .addSeparator()
    .addItem('🗑️ Clear All Scores', 'clearAllScoresMenuItem')
    .addToUi();
}

function showSheetList() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets().map(function(s) { 
    return s.getName() + ' (' + s.getLastRow() + ' rows)'; 
  }).join('\n');
  Logger.log('Sheets:\n' + sheets);
  SpreadsheetApp.getUi().alert('Danh sách sheets:\n\n' + sheets);
}

function clearAllScoresMenuItem() {
  if (Browser.msgBox('Xóa TẤT CẢ điểm số?', Browser.Buttons.YES_NO) == Browser.Buttons.YES) {
    clearScores(SpreadsheetApp.getActiveSpreadsheet());
    Browser.msgBox('Đã xóa tất cả điểm số!');
  }
}
```

---

### Bước 4: Deploy Đúng Cách

1. **File** → **Save** (Ctrl+S)

2. **Deploy** → **New deployment**

3. Cấu hình:
   ```
   Select type: ⚙️ Web app
   Description: Version 2 - Fixed CORS
   Execute as: 👤 Me
   Who has access: 🌍 Anyone  ← QUAN TRỌNG NHẤT!
   ```

4. Click **Deploy**

5. **Copy URL Web App** (kết thúc bằng `/exec`)

6. **Paste vào game**: Mở game → ⚙️ Quản trị → Tab Google Sheet → Dán URL → Klik "🧪 Kiểm Tra Kết Nối"

---

## ✅ KIỂM TRA SAU KHI DEPLOY

### 1. Kiểm tra URL hoạt động
Mở trình duyệt và truy cập:
```
https://script.google.com/macros/s/YOUR_PROJECT_ID/exec?action=test
```

Nếu thấy JSON: `{"success":true,...}` → Thành công! ✅

### 2. Kiểm tra các tab trong Sheet

Mở Google Sheet và đảm bảo có 4 tab:
- `Cau_Hoi` (ngân hàng câu hỏi)
- `Hoc_Sinh` (danh sách học sinh)  
- `Lich_Su_Diem` (bảng xếp hạng)
- `Cai_Dat` (cài đặt)

### 3. Chạy thử game

1. Mở game: `games/04_mn_phan_loai_rac/game_01_Bat_dau.html`
2. Chơi 1 ván
3. Kiểm tra Google Sheet → tab `Lich_Su_Diem` → phải có dòng mới!

---

## ❓ BUG FIXES ĐÃ ỨNG DỤNG

| Lỗi | Nguyên nhân | Fix |
|-----|-------------|-----|
| `Cannot read properties of undefined (reading 'parameter')` | Object `e` không tồn tại khi deploy sai | Kiểm tra `if (e && e.parameter)` trước khi dùng |
| CORS blocked | Browser chặn response từ Apps Script | Dùng `mode: 'no-cors'` cho POST |
| Response không đọc được | no-cors mode không return body | Chỉ kiểm tra status, không parse body |
| Data format sai | Field names không khớp giữa client/server | Chuẩn hóa field names trong `addScore()` |

---

## 📞 HỖ TRỢ

Nếu vẫn gặp lỗi:
1. Mở Apps Script → **Execution log** (View → Logs)
2. Copy lỗi chi tiết
3. Kiểm tra lại **Who has access: Anyone**

---

*Version: 2.0 | Updated: 2024 | Author: AgnesCode Educational Team*
