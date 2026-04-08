import puppeteer from 'puppeteer';

(async () => {
    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();

        page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
        page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));
        page.on('requestfailed', request => {
            console.log(`REQUEST FAILED: ${request.url()} - ${request.failure()?.errorText}`);
        });

        console.log("Navigating to localhost...");
        await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });

        await new Promise(r => setTimeout(r, 1000));

        const content = await page.evaluate(() => document.getElementById('root')?.innerHTML || "NO ROOT DIR");
        console.log('--- ROOT CONTENT ---');
        console.log(content.substring(0, 1500));

        await browser.close();
    } catch (err) {
        console.error("Puppeteer Script Error:", err);
    }
})();
