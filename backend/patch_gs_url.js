const fs = require('fs');
const path = 'D:\\laptrinhtrochoi\\phanlaoirac\\games\\04_mn_phan_loai_rac\\game_01_Bat_dau.html';

// Read the file
let content = fs.readFileSync(path, 'utf8');

// The GS URL to inject
const GS_URL = 'https://script.google.com/macros/s/AKfycbxZ8FAOKpYPJeKTRX4TzoQWMY-z1kAFWQW1gkyRR0Bu2QvElD1dn9mGx5bwvCOBovtg5w/exec';

// 1. Replace appUrl: '' with the actual URL
content = content.replace(/appUrl: '',/g, `appUrl: '${GS_URL}',`);
console.log('✅ Step 1: Updated appUrl');

// 2. Add auto-fill in openAdmin function
const oldOpenAdmin = `openAdmin(){
      document.getElementById('adminOverlay').classList.add('show');`;
      
const newOpenAdmin = `openAdmin(){
      // Auto-fill GS URL from localStorage
      const savedGsUrl = localStorage.getItem('plr_gs_url');
      if(savedGsUrl) document.getElementById('gsAppUrl').value = savedGsUrl;
      document.getElementById('adminOverlay').classList.add('show');`;

if (content.includes(oldOpenAdmin)) {
    content = content.replace(oldOpenAdmin, newOpenAdmin);
    console.log('✅ Step 2: Added auto-fill to openAdmin');
} else {
    console.log('⚠️ Step 2: openAdmin pattern not found, checking...');
    // Try to find it
    const match = content.match(/openAdmin\(\)[^{]*\{[^}]*document\.getElementById\('adminOverlay'\)\.classList\.add\('show'\)/);
    if (match) {
        console.log('Found:', match[0].substring(0, 100));
    }
}

// 3. Update the default placeholder text
content = content.replace(
    'placeholder="https://script.google.com/macros/s/.../exec"',
    `placeholder="${GS_URL}"`
);
console.log('✅ Step 3: Updated placeholder');

// Write back
fs.writeFileSync(path, content, 'utf8');
console.log('\n🎉 Patch completed successfully!');
console.log('Game URL is now hardcoded:', GS_URL);
