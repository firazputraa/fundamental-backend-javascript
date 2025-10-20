const fs = require('fs');
const path = require('path');


class storageService{
  constructor(folder){
    this._folder = folder;
    if(!fs.existsSync(folder)){
      fs.mkdirSync(folder, {
        recursive: true
      });
    }
  }
  writeFile(file, meta){
    const fileName = +new Date() + meta.filename;
    const filePath = path.resolve(this._folder, fileName);
    const fileStream = fs.createWriteStream(filePath);

    return new Promise((resolve, reject) => {
      fileStream.on('error', (error) => reject(error));
      file.pipe(fileStream);
      file.on('end', () => resolve(fileName))
    })
  }
}

module.exports = storageService;