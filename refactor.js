const fs = require('fs');
const path = require('path');

function walkDir(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walkDir(file));
        } else { 
            if (file.endsWith('Calculator.tsx')) results.push(file);
        }
    });
    return results;
}

const srcDir = path.join(__dirname, 'src/modules/distributions');
const files = walkDir(srcDir);

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Skip files that already have renderChart
  if (content.includes('renderChart={')) {
    console.log(`Skipping ${path.basename(file)} (already has renderChart)`);
    return;
  }

  // Find the ReportActions tag
  // We need to carefully match <ReportActions ... />
  // Note: it might have newlines or other attributes.
  const reportActionsRegex = /<ReportActions[\s\S]*?chartElementId="([^"]+)"[\s\S]*?\/>/;
  const match = content.match(reportActionsRegex);

  if (!match) {
    console.log(`No ReportActions found in ${path.basename(file)} or format differs`);
    return;
  }

  const chartElementId = match[1];

  const startContainerRegex = new RegExp(`id="${chartElementId}"[^>]*>\\s*(<ResponsiveContainer[\\s\\S]*?<\\/ResponsiveContainer>)`);
  const containerMatch = content.match(startContainerRegex);

  if (!containerMatch) {
    console.log(`Could not find ResponsiveContainer block for ${chartElementId} in ${path.basename(file)}`);
    return;
  }

  let responsiveContainerBlock = containerMatch[1];
  
  responsiveContainerBlock = responsiveContainerBlock.replace(/width="100%"/g, 'width={800}');
  responsiveContainerBlock = responsiveContainerBlock.replace(/height="100%"/g, 'height={400}');

  // In the extracted block, replace t( with tLocal(
  let translatedBlock = responsiveContainerBlock.replace(/\bt\(/g, 'tLocal(');

  // We only replace the matched `<ReportActions ... />` string.
  const originalReportActions = match[0];
  const newReportActions = originalReportActions.replace(
    /\/>$/,
    `renderChart={(tLocal) => (\n                  ${translatedBlock.split('\\n').join('\\n                  ')}\n                )}\n              />`
  );

  content = content.replace(originalReportActions, newReportActions);

  fs.writeFileSync(file, content, 'utf8');
  console.log(`Updated ${path.basename(file)}`);
});
