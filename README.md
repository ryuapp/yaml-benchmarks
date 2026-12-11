# YAML benchmarks for JS

[GitHub OpenAPI](https://github.com/github/rest-api-description/blob/b92256ce46b5b43d8b43e016c9a8158167a23b0a/descriptions/api.github.com/api.github.com.yaml) · 11.28 MB · Mean parse time relative to the fastest result. Lower is better.

![YAML parse times for GitHub OpenAPI](./benchmark.svg)

```sh
bun install --frozen-lockfile
bun run bench
```

Run `bun run chart` to regenerate the chart locally. To open or update a pull request, run **Update benchmark chart** from the Actions tab on `main`.
