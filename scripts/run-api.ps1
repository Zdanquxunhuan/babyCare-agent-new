# 从 .env 读取环境变量并启动后端（仅供本地开发）
# 用法：pwsh -File scripts/run-api.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root ".env"

if (-not (Test-Path $envFile)) {
    throw "缺少 .env，请先复制 .env.example 为 .env"
}

Get-Content $envFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -eq "" -or $line.StartsWith("#")) { return }
    $idx = $line.IndexOf("=")
    if ($idx -lt 1) { return }
    $name = $line.Substring(0, $idx).Trim()
    $value = $line.Substring($idx + 1).Trim()
    if ($name) { Set-Item -Path "Env:$name" -Value $value }
}

$env:JAVA_HOME = "F:\ayd\jdk-21"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

$jar = Join-Path $root "target\baby-care-agent-new-0.0.1-SNAPSHOT.jar"
if (-not (Test-Path $jar)) {
    throw "缺少 jar，请先执行 mvnw -DskipTests package"
}

Write-Host "启动后端 · 模型 $env:MODEL_NAME · 端点 $env:MODEL_BASE_URL"
& "$env:JAVA_HOME\bin\java.exe" -jar $jar