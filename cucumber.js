const dotenv = require('dotenv');

dotenv.config({
  path: `.env.${process.env.ENV || 'qa'}`
});

module.exports = {
  default: {
    require: [
      'src/steps/**/*.ts',
      'src/hooks/**/*.ts'
    ],
    requireModule: ['ts-node/register'],
    format: [
      'progress',
      'json:reports/cucumber-report.json',
      'html:reports/cucumber-report.html'
    ]
  }
};