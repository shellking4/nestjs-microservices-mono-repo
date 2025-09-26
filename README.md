# To start a service
```bash
npm run start:dev -- <service name>
```

# To build the docker image of a service
Stay in the root directory of the project
```bash
docker build --file Dockerfile.auth -t sgat-auth .
```