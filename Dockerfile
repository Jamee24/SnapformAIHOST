FROM node:20.5-bookworm-slim As build-stage
ENV NX_DAEMON=false

RUN apt update && apt upgrade --yes && apt install --yes python3 make g++

WORKDIR /app
COPY . .

RUN npm ci
RUN npm install -global nx
RUN nx run build --verbose

FROM node:20.5-alpine AS runtime

ADD "https://www.random.org/cgi-bin/randbyte?nbytes=10&format=h" skipcache
RUN apk update && apk upgrade --no-interactive
RUN npm install --global serve

RUN addgroup --gid 10001 notroot \
    && adduser --uid 10001 --ingroup notroot notroot --disabled-password --no-create-home

WORKDIR /app
COPY --from=build-stage /app/dist/kingprobate/ /app/dist/kingprobate/

USER notroot:notroot
EXPOSE 8080

CMD ["serve", "--single", "dist/kingprobate/", "--listen", "tcp://0.0.0.0:8080"]
