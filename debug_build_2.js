import { exec } from 'child_process';
import fs from 'fs';

console.log("Starting build debug...");
exec('npx vite build --debug', (error, stdout, stderr) => {
    const output = `STDOUT:\n${stdout}\n\nSTDERR:\n${stderr}\n\nERROR:\n${error ? error.message : 'None'}`;
    fs.writeFileSync('build_log_latest.txt', output, 'utf8');
    console.log("Build debug complete.");
});
