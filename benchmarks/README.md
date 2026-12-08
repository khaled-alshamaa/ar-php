# PHP example benchmarks

This Windows CMD script compares ApacheBench request throughput for the same example scripts in two Ar-PHP versions.

## Usage

Edit the ApacheBench path, base URLs, request count, concurrency, and script list at the top of `apache-benchmarks.bat`. Run it from this directory and save the results as CSV:

```bat
apache-benchmarks.bat > results.csv
```

The CSV reports requests per second for NEW and the percentage change compared with BASE. Positive values mean NEW was faster.
