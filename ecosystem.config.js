module.exports = {
  apps: [
    {
      name: 'toronto-prod',
      script: 'npm run start -- -p 3200',

      // Options reference: https://pm2.io/doc/en/runtime/reference/ecosystem-file/
      // args: 'one two',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
    },
    /*
    {
      name: 'toronto-test',
      script: 'npm run start -- -p 3201',

      // Options reference: https://pm2.io/doc/en/runtime/reference/ecosystem-file/
      // args: 'one two',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
    },
    */
  ],
};
