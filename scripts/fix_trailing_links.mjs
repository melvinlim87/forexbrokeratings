import fs from 'fs';

const files = [
  'app/preview-hero/_components/SearchClient.tsx',
  'app/preview-hero/_components/CompareClient.tsx',
  'app/preview-hero/_components/BrokerReview.tsx',
  'app/preview-hero/_components/PropFirmReview.tsx',
];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/['"]\/preview-hero\/['"]/g, "'/preview-hero'");
  fs.writeFileSync(file, content, 'utf8');
  console.log('Cleaned', file);
}
