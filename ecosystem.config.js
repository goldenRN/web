module.exports = {
  apps: [
    {
      name: 'sosmedica-web',
      cwd: __dirname,
      script: 'npm',
      args: 'start -- --hostname 127.0.0.1 --port 3000',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '127.0.0.1'
      }
    }
  ]
};
