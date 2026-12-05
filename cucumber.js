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
    requireModule: ['ts-node/register']
  }
};