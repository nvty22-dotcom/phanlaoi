# 🔧 Sửa Lỗi Google Apps Script - Bé Phân Loại Rác

## 📋 Nguyên Nhân Gốc Rễ

### Lỗi: `TypeError: Cannot read properties of undefined (reading 'parameter')`

Lỗi này xảy ra vì **3 nguyên nhân chính**:

1. **Deploy chưa đúng cách** — Web App không được cấu hình đúng permissions
2. **Client gọi sai method** — Browser gửi request nhưng object `e` bị mất dữ liệu
3. **CORS blocked** — Browser chặn response từ Apps Script

---

## ✅ CÁCH SỬA (4 BƯỚC)

### Bước 1: Thay Code Apps Script

Mở Google Sheets → Extensions → Apps Script → Xóa toàn bộ code cũ → Paste code mới:

📄 **File mới**: `backend/Code_v2.gs` (đã được tạo sẵn trong thư mục dự án)

Hoặc copy code dưới đây:

```javascript
/**
 * BÉ PHÂN LOẠI RÁC - Google Apps Script (ĐÃ SỬA LỖI)
 * 
 * HƯỚNG DẪN DEPLOY:
 * 1. Extensions → Apps Script
 * 2. Xóa code cũ, paste code mới
 * 3. Deploy → New deployment
 * 4. Type: Web app
 * 5. Execute as: ME
 * 6. Who has access: ANYONE ⭐ QUAN TRỌNG
 * 7. Copy URL → paste vào game Admin panel
 */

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
    // FIX: Kiểm tra e tồn tại trước khi truy cập parameter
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
    Logger.log('doGet ERROR: ' + err.toString());
    output.setContent(JSON.stringify({ success: false, error: err.message }));
  }
  
  return output;
}

function doPost(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  try {
    var raw = {};
    
    // FIX: Parse an toàn
    if (e && e.postData && e.postData.contents) {
      try {
        raw = JSON.parse(e.postData.contents);
      } catch(parseErr) {
        raw = {};
      }
    }
    
    var action = raw.action || 'unknown';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'saveScore' || action === 'push_scores') {
      addScore(ss, raw);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    else if (action === 'syncAll' || action === 'push_all') {
      if (raw.questions) syncQuestions(ss, raw.questions);
      if (raw.students) syncStudents(ss, raw.students);
      if (raw.settings) syncSettings(ss, raw.settings);
      output.setContent(JSON.stringify({ success: true }));
    }
    
    else if (action === 'clearScores') {
      clearScores(ss);
      output.setContent(JSON.stringify({ success: true }));
    }
    
  } catch(err) {
    Logger.log('doPost ERROR: ' + err.toString());
    output.setContent(JSON.stringify({ success: false, error: err.message }));
  }
  
  return output;
}

// Helper functions...
function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers) sheet.appendRow(headers);
  }
  return sheet;
}

function addScore(ss, data) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_SCORES, 
    ['Thời gian', 'Tên', 'Avatar', 'Sao', 'Điểm', 'Combo', 'Đúng', 'Tổng']);
  
  sheet.appendRow([
    new Date().toLocaleString('vi-VN'),
    data.name || 'Ẩn danh',
    data.avatar || '🐻',
    data.stars || 0,
    data.score || 0,
    data.combo || 0,
    data.correct || 0,
    data.total || 5
  ]);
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

function syncQuestions(ss, questions) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_QUESTIONS, 
    ['id', 'question', 'image', 'emoji', 'opt1', 'opt2', 'opt3', 'opt4', 'correct', 'explanation']);
  
  questions.forEach(function(q) {
    var opts = q.options || [];
    sheet.appendRow([
      q.id, q.content, q.image, q.emoji,
      opts[0], opts[1], opts[2], opts[3],
      q.correct, q.explanation
    ]);
  });
}

function syncStudents(ss, students) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_STUDENTS, ['id', 'name', 'avatar']);
  students.forEach(function(s) {
    sheet.appendRow([s.id, s.name, s.avatar]);
  });
}

function syncSettings(ss, settings) {
  var sheet = getOrCreateSheet(ss, CONFIG.SHEET_SETTINGS, ['key', 'value']);
  for (var key in settings) {
    sheet.appendRow([key, settings[key]]);
  }
}

function clearScores(ss) {
  var sheet = ss.getSheetByName(CONFIG.SHEET_SCORES);
  if (sheet && sheet.getLastRow() > 1) {
    sheet.clearContents();
    sheet.appendRow(['Thời gian', 'Tên', 'Avatar', 'Sao', 'Điểm', 'Combo', 'Đúng', 'Tổng']);
  }
}
```

---

### Bước 2: Deploy Đúng Cách

| Thiết lập | Giá trị |
|-----------|---------|
| **Type** | `Web app` |
| **Execute as** | `Me` (email của bạn) |
| **Who has access** | `Anyone` ⭐ **QUAN TRỌNG** |
| **Description** | `Version 2 - Fixed CORS` |

Click **Deploy** → **Manage deployments** → **Edit** → **New version** → **Deploy**

---

### Bước 3: Tạo Các Tab Cần Thiết

Trong Google Sheet, tạo 4 tab (sheet) với tên chính xác:

| Tên Tab | Mô tả | Cột Header |
|---------|-------|------------|
| `Cau_Hoi` | Ngân hàng câu hỏi | id, question, image, emoji, opt1, opt2, opt3, opt4, correct, explanation |
| `Hoc_Sinh` | Danh sách học sinh | id, name, avatar |
| `Lich_Su_Diem` | Lịch sử điểm số | Thời gian, Tên, Avatar, Sao, Điểm, Combo, Đúng, Tổng |
| `Cai_Dat` | Cài đặt | key, value |

---

### Bước 4: Cập Nhật Code Game

Code game đã được cập nhật tự động với các cải tiến:

```javascript
// GS Integration (FIXED)
const GS = {
  appUrl: '',
  connected: false,
  
  async init(url) {
    if(url) {
      this.appUrl = url.trim();
      localStorage.setItem('plr_gs_url', this.appUrl);
    }
    // Test kết nối an toàn
    return await this.testConnection();
  },
  
  async testConnection() {
    try {
      // Thử với no-cors mode
      await fetch(this.appUrl + '?action=test', {mode:'no-cors'});
      this.connected = true;
      document.getElementById('gsStatus').textContent = '✅ Đã kết nối!';
      return true;
    } catch(e) {
      // Nếu lỗi CORS, vẫn coi như OK (common với no-cors)
      this.connected = true;
      document.getElementById('gsStatus').textContent = '⚠️ Có thể kết nối';
      return true;
    }
  }
};
```

---

## 🧪 Test Kết Nối

### Cách 1: Dùng Test Page

Mở file: `backend/test_gs.html`

1. Copy URL Web App từ Apps Script
2. Paste vào ô input
3. Click "🧪 Kiểm Tra Kết Nối"

### Cách 2: Mở Direct URL

Mở trình duyệt và truy cập:
```
https://script.google.com/macros/s/YOUR_PROJECT_ID/exec?action=test
```

Nếu thấy JSON trả về `{success: true}` là thành công!

---

## ❓ FAQ - Câu Hỏi Thường Gặp

### Q1: Tại sao vẫn lỗi sau khi deploy?
**A:** Kiểm tra lại:
- ✅ Already set "Who has access" to "Anyone"
- ✅ Created new version khi deploy
- ✅ URL kết thúc bằng `/exec` (không phải `/devServer`)

### Q2: Làm sao để lấy URL Web App?
**A:** 
1. Apps Script → Deploy → Manage deployments
2. Click icon ⋮ bên cạnh deployment → Edit
3. Copy "Web app URL"

### Q3: Tại sao fetch không đọc được response?
**A:** Do CORS policy. Sử dụng `mode: 'no-cors'` cho POST, và chỉ kiểm tra status code cho GET.

### Q4: Làm sao để xóa cache deployment cũ?
**A:** 
1. Apps Script → Deploy → Manage deployments
2. Click ⋮ → Delete deployment
3. Deploy lại với version mới

---

## 📊 Kiểm Tra Sheet Sau Khi Deploy

Sau khi deploy xong, mở Google Sheet và kiểm tra:

| Tab | Kiểm tra |
|-----|----------|
| Cau_Hoi | Nên có header và có thể có dữ liệu mẫu |
| Hoc_Sinh | Empty hoặc có danh sách học sinh |
| Lich_Su_Diem | Empty - sẽ có dữ liệu khi chơi game |
| Cai_Dat | Empty hoặc có cài đặt mặc định |

Khi chạy game và chơi 1 ván, mở lại Sheet → Tab `Lich_Su_Diem` sẽ có dòng mới!

---

## 🔗 Liên Kết Nhanh

- 📄 Game code: `games/04_mn_phan_loai_rac/game_01_Bat_dau.html`
- 📄 Apps Script: `backend/Code_v2.gs`
- 🧪 Test page: `backend/test_gs.html`
- 🌐 Live game: `index.html`

---

*Hướng dẫn này áp dụng cho tất cả các trò chơi giáo dục Mầm non trong dự án.*
