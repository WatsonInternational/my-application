#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const DAYS_AGO = 365; // How many days back to generate history
const MIN_COMMITS_PER_DAY = 0;
const MAX_COMMITS_PER_DAY = 8;

// Realistic commit messages grouped by category
const commitMessages = {
  features: [
    'Add user authentication system',
    'Implement task creation and editing',
    'Add real-time collaboration features',
    'Implement task filtering and search',
    'Add drag-and-drop task management',
    'Implement user dashboard',
    'Add project management features',
    'Implement notification system',
    'Add task comments and attachments',
    'Implement team management',
    'Add advanced analytics',
    'Implement automated workflows',
    'Add integration with external APIs',
    'Implement mobile responsive design',
    'Add dark mode theme support'
  ],
  bugfixes: [
    'Fix authentication token expiration',
    'Resolve task duplication bug',
    'Fix memory leak in socket connections',
    'Resolve CSS styling issues on mobile',
    'Fix database connection timeout',
    'Resolve race condition in task updates',
    'Fix performance issues with large datasets',
    'Resolve CORS configuration issues',
    'Fix timezone handling in date filters',
    'Resolve validation errors in forms'
  ],
  improvements: [
    'Improve database query performance',
    'Enhance error handling and logging',
    'Optimize bundle size and loading times',
    'Improve accessibility features',
    'Enhance security with rate limiting',
    'Optimize responsive design',
    'Improve test coverage',
    'Enhance documentation',
    'Optimize API response times',
    'Improve code maintainability'
  ],
  refactor: [
    'Refactor authentication middleware',
    'Clean up unused dependencies',
    'Restructure component hierarchy',
    'Refactor database models',
    'Simplify routing configuration',
    'Extract reusable utility functions',
    'Reorganize file structure',
    'Refactor state management',
    'Clean up legacy code',
    'Modernize build configuration'
  ],
  docs: [
    'Update README with setup instructions',
    'Add API documentation',
    'Update contributing guidelines',
    'Add deployment documentation',
    'Update changelog',
    'Add code examples to documentation',
    'Update troubleshooting guide',
    'Add architecture documentation',
    'Update security documentation',
    'Add performance optimization guide'
  ],
  tests: [
    'Add unit tests for authentication',
    'Add integration tests for API endpoints',
    'Add E2E tests for user flows',
    'Update test fixtures',
    'Add performance benchmarks',
    'Improve test coverage for edge cases',
    'Add load testing scenarios',
    'Update mocking strategies',
    'Add accessibility tests',
    'Improve CI/CD test pipeline'
  ]
};

// File patterns to modify for different types of commits
const filePatterns = {
  features: [
    'client/src/components/',
    'client/src/pages/',
    'server/src/routes/',
    'server/src/controllers/'
  ],
  bugfixes: [
    'client/src/utils/',
    'server/src/middleware/',
    'client/src/components/',
    'server/src/models/'
  ],
  improvements: [
    'client/src/hooks/',
    'server/src/utils/',
    'client/src/services/',
    'server/src/config/'
  ],
  refactor: [
    'client/src/',
    'server/src/',
    'package.json',
    'client/package.json'
  ],
  docs: [
    'README.md',
    'CONTRIBUTING.md',
    'docs/',
    'client/README.md'
  ],
  tests: [
    'client/src/__tests__/',
    'server/src/__tests__/',
    'cypress/integration/',
    'jest.config.js'
  ]
};

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
  date.setHours(Math.floor(Math.random() * 24));
  date.setMinutes(Math.floor(Math.random() * 60));
  return date;
}

function createDummyFile(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  const content = `// Generated file for commit simulation
// Last modified: ${new Date().toISOString()}
// Random content: ${Math.random().toString(36).substring(7)}
`;
  
  fs.writeFileSync(filePath, content);
}

function modifyExistingFile(filePath) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    content += `\n// Modified: ${new Date().toISOString()}`;
    fs.writeFileSync(filePath, content);
  }
}

function generateCommit(category) {
  const message = getRandomElement(commitMessages[category]);
  const patterns = filePatterns[category];
  const pattern = getRandomElement(patterns);
  
  // Create or modify files
  const fileCount = Math.floor(Math.random() * 3) + 1;
  const modifiedFiles = [];
  
  for (let i = 0; i < fileCount; i++) {
    let filePath;
    if (pattern.endsWith('/')) {
      const fileName = `${Math.random().toString(36).substring(7)}.js`;
      filePath = path.join(pattern, fileName);
    } else {
      filePath = pattern;
    }
    
    if (fs.existsSync(filePath)) {
      modifyExistingFile(filePath);
    } else {
      createDummyFile(filePath);
    }
    
    modifiedFiles.push(filePath);
  }
  
  return { message, files: modifiedFiles };
}

function commitFiles(message, date, files) {
  try {
    // Add files to git
    files.forEach(file => {
      try {
        execSync(`git add "${file}"`, { stdio: 'ignore' });
      } catch (error) {
        console.log(`Warning: Could not add ${file}`);
      }
    });
    
    // Commit with specific date
    const isoDate = date.toISOString();
    execSync(`git commit -m "${message}" --date="${isoDate}"`, { 
      stdio: 'ignore',
      env: { 
        ...process.env, 
        GIT_AUTHOR_DATE: isoDate,
        GIT_COMMITTER_DATE: isoDate 
      }
    });
    
    console.log(`✓ ${message}`);
  } catch (error) {
    console.log(`✗ Failed to commit: ${message}`);
  }
}

function main() {
  console.log('Generating fake git history...');
  console.log(`Creating commits for the last ${DAYS_AGO} days`);
  
  const categories = Object.keys(commitMessages);
  const commits = [];
  
  // Generate commits
  for (let day = DAYS_AGO; day >= 0; day--) {
    const commitsToday = Math.floor(Math.random() * (MAX_COMMITS_PER_DAY - MIN_COMMITS_PER_DAY + 1)) + MIN_COMMITS_PER_DAY;
    
    for (let i = 0; i < commitsToday; i++) {
      const category = getRandomElement(categories);
      const date = getRandomDate(day);
      const commit = generateCommit(category);
      
      commits.push({
        ...commit,
        date,
        category
      });
    }
  }
  
  // Sort commits by date
  commits.sort((a, b) => a.date - b.date);
  
  // Execute commits
  commits.forEach(commit => {
    commitFiles(commit.message, commit.date, commit.files);
  });
  
  console.log(`\nGenerated ${commits.length} commits`);
  console.log('Run: git log --oneline --graph to see the history');
}

if (require.main === module) {
  main();
}