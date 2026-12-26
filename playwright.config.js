import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./test',testMatch:'*.spec.js',workers:1,reporter:'list',
  use:{baseURL:'http://127.0.0.1:8787',browserName:'chromium'},
  webServer:{command:'npm run dev -- --ip 127.0.0.1 --port 8787 --local',url:'http://127.0.0.1:8787/tools/one-time-password/',timeout:60000,reuseExistingServer:false}
});
