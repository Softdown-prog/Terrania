FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json ./package.json
COPY --chown=node:node src/ ./src/
COPY --chown=node:node qa-autonomous/ ./qa-autonomous/
USER node
ENTRYPOINT ["node", "--experimental-strip-types", "qa-autonomous/cli.mjs"]
CMD ["qa-autonomous/examples/knight-100.json"]
