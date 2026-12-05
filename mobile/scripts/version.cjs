const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),mobile=path.join(root,'mobile'),{version}=require(path.join(root,'package.json'));
const [major,minor,patch]=version.split('.').map(Number),code=major*10000+minor*100+patch;
const gradle=path.join(mobile,'android/app/build.gradle');
fs.writeFileSync(gradle,fs.readFileSync(gradle,'utf8').replace(/versionCode \d+/,`versionCode ${code}`).replace(/versionName "[^"]+"/,`versionName "${version}"`));
const xcode=path.join(mobile,'ios/App/App.xcodeproj/project.pbxproj');
fs.writeFileSync(xcode,fs.readFileSync(xcode,'utf8').replace(/MARKETING_VERSION = [^;]+;/g,`MARKETING_VERSION = ${version};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g,`CURRENT_PROJECT_VERSION = ${code};`));
