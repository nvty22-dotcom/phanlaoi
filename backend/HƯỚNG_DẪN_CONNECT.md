# 🔗 HƯỚNG DẪN KẾT NỐI GOOGLE SHEETS - BÉ PHÂN LOẠI RÁC

## ✅ TRẠNG THÁI HIỆN TẠI

**Đã tích hợp sẵn URL Google Apps Script:**
```
https://script.google.com/macros/s/AKfycbxZ8FAOKpYPJeKTRX4TzoQWMY-z1kAFWQW1gkyRR0Bu2QvElD1dn9mGx5bwvCOBovtg5w/exec
```

---

## 📋 BƯỚC 1: CÀI ĐẶT GOOGLE APPS SCRIPT (5 PHÚT)

### 1.1 Mở Google Sheets
1. Truy cập: https://sheets.google.com
2. Tạo spreadsheet mới hoặc mở sheet hiện có
3. Đặt tên: **"Bé Phân Loại Rác"**

### 1.2 Mở Apps Script
1. Menu **Extensions** → **Apps Script**
2. Xóa toàn bộ code cũ (nếu có)

### 1.3 Paste Code Mới
Copy toàn bộ code dưới đây và paste vào:

```javascript
/**
 * BÉ PHÂN LOẠI RÁC - Google Apps Script
 * Kết nối với Game Giáo Dục Môi Trường
 */

var CONFIG = {
  SHEET_QUESTIONS: 'Cau_Hoi',
  SHEET_STUDENTS: 'Hoc_Sinh', 
  SHEET_SCORES: 'Lich_Su_Diem',
  SHEET_SETTINGS: 'Cai_Dat',
  MAX_HISTORY_ROWS: 200
};

// ========== GET Request (Đọc dữ liệu) ==========
function doGet(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    var params = {};
    if (e && e.parameter) params = e.parameter;
    
    var action = params.action || 'getData';
    Logger.log('[doGet] Action: ' + action);
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'test') {
      output.setContent(JSON.stringify({
        success: true,
        spreadsheetName: ss.getName(),
        timestamp: new Date().toISOString(),
        message: 'Kết nối thành công!'
      }));
      
    } else if (action === 'getData' || action === 'fetch') {
      var data = {
        success: true,
        questions: fetchSheetData(ss, CONFIG.SHEET_QUESTIONS),
        students: fetchSheetData(ss, CONFIG.SHEET_STUDENTS),
        settings: fetchSettings(ss, CONFIG.SHEET_SETTINGS),
        topScores: fetchTopScores(ss, CONFIG.SHEET_SCORES, 10)
      };
      output.setContent(JSON.stringify(data));
    }
    
  } catch(err) {
    Logger.log('[doGet] ERROR: ' + err.toString());
    output.setContent(JSON.stringify({ success: false, error: err.message }));
  }
  
  return output;
}

// ========== POST Request (Ghi dữ liệu) ==========
function doPost(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    var raw = {};
    if (e && e.postData && e.postData.contents) {
      try { raw = JSON.parse(e.postData.contents); } 
      catch(parseErr) { raw = {}; }
    }
    
    var action = raw.action || 'unknown';
    Logger.log('[doPost] Action: ' + action);
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Lưu điểm số
    if (action === 'saveScore' || action === 'push_scores') {
      addScore(ss, raw);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    // Đồng bộ tất cả
    else if (action === 'syncAll' || action === 'push_all') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      if (raw.students) syncStudents(ss, raw.students);
      if (raw.settings) syncSettings(ss, raw.settings);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    // Xóa điểm
    else if (action === 'clearScores') {
      clearScores(ss);
      output.setContent(JSON.stringify({ success: true }));
    }
    
  } catch(err) {
    Logger.log('[doPost] ERROR: ' + err.toString());
    output.setContent(JSON.stringify({ success: false, error: err.message }));
  }
  
  return output;
}

// ========== Helper Functions ==========
function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers) sheet.appendRow(headers);
  }
  return sheet;
}

function addScore(ss, data) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_SCORES, [
    'Thời gian', 'Tên', 'Avatar', 'Sao', 'Điểm', 'Combo', 'Đúng', 'Tổng'
  ]);
  
  var now = new Date();
  sheet.appendRow([
    now.toLocaleString('vi-VN'),
    data.name || 'Ẩn danh',
    data.avatar || '🐻',
    data.stars || 0,
    data.score || 0,
    data.combo || 0,
    data.correct || 0,
    data.total || 5
  ]);
  
  trimSheet(sheet, CONFIG.MAX_HISTORY_ROWS);
}

function syncQuestions(ss, questions) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_QUESTIONS, [
    'id', 'question', 'image', 'emoji', 'opt1', 'opt2', 'opt3', 'opt4', 'correct', 'explanation'
  ]);
  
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
      q.explanation || ''
    ]);
  });
}

function syncStudents(ss, students) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_STUDENTS, ['id', 'name', 'avatar']);
  
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
  }
  
  students.forEach(function(s) {
    sheet.appendRow([s.id || '', s.name || '', s.avatar || '🐻']);
  });
}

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
}

function clearScores(ss) {
  var sheet = ss.getSheetByName(CONFIG.SHEET_SCORES);
  if (sheet && sheet.getLastRow() > 1) {
    sheet.clearContents();
    sheet.appendRow(['Thời gian', 'Tên', 'Avatar', 'Sao', 'Điểm', 'Combo', 'Đúng', 'Tổng']);
  }
}

function fetchSheetData(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var result = [];
  
  for (var i = 1; i < values.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[i][j];
    }
    result.push(obj);
  }
  return result;
}

function fetchTopScores(ss, sheetName, limit) {
  var all = fetchSheetData(ss, sheetName);
  all.sort(function(a, b) {
    return (b.Sao || 0) - (a.Sao || 0);
  });
  return all.slice(0, limit);
}

function fetchSettings(ss, sheetName) {
  var data = fetchSheetData(ss, sheetName);
  var settings = {};
  data.forEach(function(row) {
    if (row.key) settings[row.key] = row.value;
  });
  return settings;
}

function trimSheet(sheet, maxRows) {
  var lastRow = sheet.getLastRow();
  if (lastRow > maxRows + 1) {
    sheet.deleteRows(2, lastRow - maxRows - 1);
  }
}

// ========== Test Functions ==========
function testConnection() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return {
    success: true,
    spreadsheetName: ss.getName(),
    timestamp: new Date().toLocaleString('vi-VN')
  };
}

function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🎮 Bé Phân Loại Rác')
    .addItem('🧪 Test Connection', 'testConnection')
    .addToUi();
}
```

### 1.4 Deploy Web App ⭐ QUAN TRỌNG

1. Click nút **"Deploy"** (góc trên bên phải)
2. Chọn **"Manage deployments"**
3. Click **"New deployment"** (góc dưới trái)
4. Cấu hình:
   ```
   Type: ⚙️ Web app
   Description: Version 1 - Fixed
   Execute as: 👤 Me
   Who has access: 🌍 Anyone  ← BẮT BUỘC!
   ```
5. Click **"Deploy"**
6. **COPY URL Web App** (kết thúc bằng `/exec`)

---

## 📋 BƯỚC 2: TẠO CÁC TAB TRONG GOOGLE SHEET

Sau khi deploy, tạo 4 tab (sheet) trong Google Sheet:

### Tab 1: Cau_Hoi
| Cột | Tên |
|-----|-----|
| A | id |
| B | question |
| C | image |
| D | emoji |
| E | opt1 |
| F | opt2 |
| G | opt3 |
| H | opt4 |
| I | correct |
| J | explanation |

### Tab 2: Hoc_Sinh
| Cột | Tên |
|-----|-----|
| A | id |
| B | name |
| C | avatar |

### Tab 3: Lich_Su_Diem
| Cột | Tên |
|-----|-----|
| A | Thời gian |
| B | Tên |
| C | Avatar |
| D | Sao |
| E | Điểm |
| F | Combo |
| G | Đúng |
| H | Tổng |

### Tab 4: Cai_Dat
| Cột | Tên |
|-----|-----|
| A | key |
| B | value |

---

## 📋 BƯỚC 3: SỬ DỤNG GAME

### 3.1 Mở Game
1. Mở file: `games/04_mn_phan_loai_rac/game_01_Bat_dau.html`
2. Hoặc chạy qua server local

### 3.2 Kiểm Tra Kết Nối
1. Chơi 1 ván game
2. Sau khi chơi xong, kiểm tra Google Sheet tab **Lich_Su_Diem**
3. Phải có dòng điểm mới xuất hiện! ✅

### 3.3 Đồng Bộ Dữ Liệu
1. Nhấn **⚙️ Quản trị**
2. Vào tab **🌐 Google Sheet**
3. Klik **"📥 Tải Từ Sheet"** để lấy dữ liệu
4. Klik **"📤 Đẩy Lên Sheet"** để đồng bộ

---

## ❓ FAQ - CÂU HỎI THƯỜNG GẶP

### Q1: Vẫn lỗi sau khi deploy?
**A:** Kiểm tra:
- ✅ "Who has access" đã là **"Anyone"** chưa?
- ✅ Đã click **"New version"** khi deploy lại chưa?
- ✅ URL kết thúc bằng **`/exec`** chứ không phải `/devServer`?

### Q2: Làm sao lấy URL Web App mới?
**A:**
1. Apps Script → Deploy → Manage deployments
2. Click ⋮ bên cạnh deployment → Edit
3. Copy "Web app URL"

### Q3: Tại sao điểm không hiện trên Sheet?
**A:** 
1. Kiểm tra console browser (F12) có lỗi gì không
2. Đảm bảo tab **Lich_Su_Diem** đã tồn tại trong Sheet
3. Thử mở URL trực tiếp trên trình duyệt để test

### Q4: Cần tạo lại Google Sheet mới không?
**A:** Không cần! URL đã được tích hợp sẵn trong game. Chỉ cần:
1. Đảm bảo Apps Script đã deploy đúng
2. Tạo 4 tab theo hướng dẫn
3. Chơi game và kiểm tra Sheet

---

## 🔗 LIÊN KẾT NHANH

| Mục | Trạng Thái |
|-----|------------|
| Game URL | ✅ Đã tích hợp |
| Apps Script Code | ✅ Đã cung cấp |
| Hướng dẫn Deploy | ✅ Đầy đủ |
| Tạo Tabs | ✅ 4 tabs cần thiết |

---

## 📞 HỖ TRỢ

Nếu gặp vấn đề:
1. Mở Apps Script → **View** → **Execution log**
2. Copy thông báo lỗi
3. Kiểm tra lại bước Deploy (đặc biệt "Who has access: Anyone")

---

*Version: 1.0 | Updated: 2024 | Author: AgnesCode Educational Team*
