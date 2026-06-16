const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env.local') });

const appid = process.env.TARO_APP_WEAPP_APPID;
const keyPath = path.resolve(__dirname, 'key', 'private.appid.key');
const keyContent = fs.readFileSync(keyPath, 'utf8').trim();

console.log('=== CI 配置检查 ===');
console.log('AppID:', appid);
console.log('密钥文件:', keyPath);
console.log('密钥长度:', keyContent.length + ' 字符');
console.log('AppID 有效:', appid && appid.startsWith('wx') ? 'YES' : 'NO');
console.log('密钥有效:', keyContent.length === 32 ? 'YES' : 'NO (需32位)');
console.log('CI 上传就绪:', appid && keyContent.length === 32 ? 'YES' : 'NO');
