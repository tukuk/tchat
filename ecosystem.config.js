module.exports = {
  apps: [
    {
      name: 'tchat',
      script: 'index.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3002,
        HOST: '0.0.0.0'
      }
    }
  ]
};
