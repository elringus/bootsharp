# Dependency Injection

When using [modules](/guide/interop-modules), it's convenient to use a dependency injection mechanism to automatically route generated module implementations for the services that needs them.

The example below uses `Microsoft.Extensions.DependencyInjection`:

```xml
<Project Sdk="Microsoft.NET.Sdk">

    <PropertyGroup>
        <TargetFramework>net11.0</TargetFramework>
        <RuntimeIdentifier>browser-wasm</RuntimeIdentifier>
    </PropertyGroup>

    <ItemGroup>
        <PackageReference Include="Bootsharp" Version="*-*"/>
        <PackageReference Include="Microsoft.Extensions.DependencyInjection" Version="*"/>
    </ItemGroup>

</Project>
```

— and use `AddBootsharp` extension method to inject the generated import implementations; `RunBootsharp` will initialize generated export implementation by requiring the handlers, which should be added to the services collection before.

```csharp
using Bootsharp;
using Microsoft.Extensions.DependencyInjection;

[assembly: Export(
    typeof(IExported),
    // other APIs to export to JavaScript
)]

[assembly: Import(
    typeof(IImported),
    // other APIs to import from JavaScript
)]

new ServiceCollection()
    // Inject generated implementation of IImported.
    .AddBootsharp()
    // Inject other services, which may require IImported.
    .AddSingleton<SomeService>()
    // Provide handler for the exported interface.
    .AddSingleton<IExported, Exported>()
    // Build the collection.
    .BuildServiceProvider()
    // Initialize the exported implementations.
    .RunBootsharp();
```

`IImported` can now be requested via .NET's DI, while `IExported` APIs are available in JavaScript:

```csharp
public class SomeService (IImported imported) { }
```

```ts
import { Exported } from "bootsharp";
```

::: tip EXAMPLE
Find example on using the DI extension in the [React sample](https://github.com/elringus/bootsharp/blob/main/samples/react).
:::
