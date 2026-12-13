import Module from "node:module";

const originalLoad = (Module as unknown as { _load: (...args: unknown[]) => unknown })
  ._load;

(Module as unknown as { _load: (...args: unknown[]) => unknown })._load = function (
  request: string,
  parent: unknown,
  isMain: boolean,
) {
  if (request === "server-only") {
    return {};
  }
  return originalLoad.call(this, request, parent, isMain);
};