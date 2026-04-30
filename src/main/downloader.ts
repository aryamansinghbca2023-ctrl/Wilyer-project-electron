import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import * as http from 'http';
import { app } from 'electron';

export class DownloaderService {
  private cacheDir: string;

  constructor() {
    this.cacheDir = path.join(app.getPath('userData'), 'media-cache');
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  public getCacheDir(): string {
    return this.cacheDir;
  }

  public async downloadFile(urlStr: string, id: string): Promise<string | null> {
    try {
      const url = new URL(urlStr);
      const ext = path.extname(url.pathname);
      const filename = `${id}${ext}`;
      const filePath = path.join(this.cacheDir, filename);

      // Check if file exists in cache
      if (fs.existsSync(filePath)) {
        return filePath;
      }

      console.log(`Downloading ${urlStr} to ${filePath}`);

      return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filePath);
        const protocol = url.protocol === 'https:' ? https : http;

        protocol.get(urlStr, (response) => {
          if (response.statusCode === 200) {
            response.pipe(file);
            file.on('finish', () => {
              file.close();
              resolve(filePath);
            });
          } else {
            file.close();
            fs.unlink(filePath, () => {}); // Delete the file async. (But we don't check the result)
            console.error(`Failed to download ${urlStr}. Status Code: ${response.statusCode}`);
            resolve(null);
          }
        }).on('error', (err) => {
          fs.unlink(filePath, () => {});
          console.error(`Error downloading ${urlStr}:`, err.message);
          resolve(null);
        });
      });
    } catch (err) {
      console.error(`Invalid URL or download error: ${urlStr}`, err);
      return null;
    }
  }
}
