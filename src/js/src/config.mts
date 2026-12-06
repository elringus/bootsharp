import type { RuntimeConfig, JsAsset } from "./dotnet/index.mjs";
import { BinaryResource, BootResources, manifest } from "./resources.mjs";
import * as nativeModule from "./dotnet/dotnet.native.js";
import * as runtimeModule from "./dotnet/dotnet.runtime.js";

/** Builds .NET runtime configuration from the specified boot resources. */
export function buildConfig(resources: BootResources): RuntimeConfig {
    return {
        resources: {
            wasmNative: [resolveAsset({ name: manifest.wasm, content: resources.wasm })],
            jsModuleNative: [resolveModule("dotnet.native.js", nativeModule)],
            jsModuleRuntime: [resolveModule("dotnet.runtime.js", runtimeModule)],
            assembly: resources.assemblies?.map(resolveAsset),
            icu: resources.icu?.map(resolveAsset),
            wasmSymbols: resources.symbols?.map(resolveAsset),
            pdb: resources.pdb?.map(resolveAsset)
        },
        mainAssemblyName: manifest.entryAssemblyName,
        globalizationMode: resolveGlobalizationMode(),
        debugLevel: resources.symbols ? -1 : undefined
    };

    function resolveModule(name: string, exports: unknown): JsAsset {
        return { name, moduleExports: exports };
    }

    function resolveAsset(res: BinaryResource) {
        const buffer = resolveBinary(res.content);
        return { name: res.name, virtualPath: res.name, buffer };
    }

    function resolveGlobalizationMode(): RuntimeConfig["globalizationMode"] {
        if (!resources.icu) return "invariant" as never;
        if (resources.icu.some(res => res.name === "icudt.dat")) return "all" as never;
        return "sharded" as never;
    }

    function resolveBinary(content: ArrayBuffer | string): ArrayBuffer {
        if (typeof content !== "string") return content;
        return Uint8Array.fromBase64(content).buffer;
    }
}
