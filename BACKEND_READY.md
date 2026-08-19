# ✅ ĐÃ TÍCH HỢP GOOGLE SHEETS THÀNH CÔNG!

## 🎉 TRẠNG THÁI HIỆN TẠI

**URL Google Apps Script đã được thêm vào game:**
```
https://script.google.com/macros/s/AKfycbxZ8FAOKpYPJeKTRX4TzoQWMY-z1kAFWQW1gkyRR0Bu2QvElD1dn9mGx5bwvCOBovtg5w/exec
```

---

## 📁 CÁC FILE ĐÃ TẠO

```
D:\laptrinhtrochoi\phanlaoirac\
├── games\04_mn_phan_loai_rac\
│   └── game_01_Bat_dau.html  ✅ Đã tích hợp GS URL
├── backend\
│   ├── Code_v2.gs            📄 Apps Script code (copy paste vào)
│   ├── HƯỚNG_DẪN_CONNECT.md  📖 Hướng dẫn chi tiết
│   ├── test_gs.html          🧪 Công cụ test kết nối
│   └── patch_gs_url.js       🔧 Script patch tự động
└── README_FIX.md             📋 Tóm tắt fix lỗi
```

---

## ⚡ BƯỚC TIẾP THEO (CHỈ 3 PHÚT)

### Bước 1: Mở Google Sheets
1. Tạo spreadsheet mới hoặc mở sheet hiện có
2. Đặt tên: **"Bé Phân Loại Rác"**

### Bước 2: Mở Apps Script
1. Menu **Extensions** → **Apps Script**
2. Xóa toàn bộ code cũ (Ctrl+A → Delete)

### Bước 3: Paste Code
Copy toàn bộ code từ file `backend/Code_v2.gs` hoặc dán code bên dưới:

```javascript
var CONFIG = {
  SHEET_QUESTIONS: 'Cau_Hoi',
  SHEET_STUDENTS: 'Hoc_Sinh', 
  SHEET_SCORES: 'Lich_Su_Diem',
  SHEET_SETTINGS: 'Cai_Dat',
  MAX_HISTORY_ROWS: 200
};

function doGet(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  try {
    var params = {};
    if (e && e.parameter) params = e.parameter;
    var action = params.action || 'getData';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'test') {
      output.setContent(JSON.stringify({
        success: true,
        spreadsheetName: ss.getName(),
        timestamp: new Date().toISOString()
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
    output.setContent(JSON.stringify({ success: false, error: err.message }));
  }
  return output;
}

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
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'saveScore' || action === 'push_scores') {
      addScore(ss, raw);
      output.setContent(JSON.stringify({ success: true }));
    } else if (action === 'syncAll' || action === 'push_all') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      if (raw.students) syncStudents(ss, raw.students);
      if (raw.settings) syncSettings(ss, raw.settings);
      output.setContent(JSON.stringify({ success: true }));
    } else if (action === 'clearScores') {
      clearScores(ss);
      output.setContent(JSON.stringify({ success: true }));
    }
  } catch(err) {
    output.setContent(JSON.stringify({ success: false, error: err.message }));
  }
  return output;
}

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
      q.id || '', q.content || q.question || '', q.image || '', q.emoji || '♻️',
      opts[0] || '', opts[1] || '', opts[2] || '', opts[3] || '',
      q.correct || 'A', q.explanation || ''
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
  all.sort(function(a, b) { return (b.Sao||0) - (a.Sao||0); });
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

function testConnection() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return { success: true, spreadsheetName: ss.getName() };
}

function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🎮 Bé Phân Loại Rác')
    .addItem('🧪 Test Connection', 'testConnection')
    .addToUi();
}
```

### Bước 4: Deploy ⭐ QUAN TRỌNG
1. **File** → **Save** (Ctrl+S)
2. **Deploy** → **New deployment**
3. Configure:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** ← BẮT BUỘC!
4. Click **Deploy**
5. Copy URL Web App

---

## 🧪 KIỂM TRA KẾT NỐI

### Cách 1: Chơi thử game
1. Mở game: `games/04_mn_phan_loai_rac/game_01_Bat_dau.html`
2. Chơi 1 ván
3. Kiểm tra Google Sheet tab **Lich_Su_Diem** → Phải có dòng mới!

### Cách 2: Dùng test page
Mở file: `backend/test_gs.html` → Dán URL → Klik "Kiểm Tra"

### Cách 3: Mở URL trực tiếp
```
https://script.google.com/macros/s/AKfycbxZ8FAOKpYPJeKTRX4TzoQWMY-z1kAFWQW1gkyRR0Bu2QvElD1dn9mGx5bwvCOBovtg5w/exec?action=test
```

---

## ✅ CẦN TẠO 4 TAB TRONG GOOGLE SHEET

| Tên Tab | Mô Tả | Header |
|---------|-------|--------|
| **Cau_Hoi** | Ngân hàng câu hỏi | id, question, image, emoji, opt1, opt2, opt3, opt4, correct, explanation |
| **Hoc_Sinh** | Danh sách học sinh | id, name, avatar |
| **Lich_Su_Diem** | Bảng xếp hạng | Thời gian, Tên, Avatar, Sao, Điểm, Combo, Đúng, Tổng |
| **Cai_Dat** | Cài đặt | key, value |

---

## 🎯 TỔNG KẾT

- ✅ **Game đã sẵn sàng** với URL Google Apps Script
- ✅ **Tích hợp tự động**: Điểm số sẽ tự động đẩy lên Sheet sau mỗi lượt chơi
- ✅ **Đồng bộ dữ liệu**: Câu hỏi, học sinh, cài đặt có thể đồng bộ 2 chiều
- ✅ **Admin panel**: Có đầy đủ công cụ quản lý và kết nối

**Chỉ cần Deploy Apps Script đúng cách là xong!** 🎉
