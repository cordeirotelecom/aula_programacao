# Preparador automatico de uma aula. Execute com -Trilha ou sem parametros para abrir o menu.
param(
    [string]$Trilha
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = 'SilentlyContinue'

$Repo = 'cordeirotelecom/aula_programacao'
$Docs = [Environment]::GetFolderPath('MyDocuments')
$Base = Join-Path $Docs 'programacao'
$Destino = Join-Path $Base 'curso_programacao'
$Tools = Join-Path $HOME 'tools'

$Aulas = @(
    @{ Id = 'java'; Nome = 'Java'; Ferramenta = 'JDK 21'; Alvo = 'java\comecar.html'; Tipo = 'html' },
    @{ Id = 'python'; Nome = 'Python'; Ferramenta = 'Python 3'; Alvo = 'python\01_fundamentos\01_ola_mundo.py'; Tipo = 'arquivo' },
    @{ Id = 'c-cpp'; Nome = 'C e C++'; Ferramenta = 'GCC e G++'; Alvo = 'c\01_fundamentos\01_ola_mundo.c'; Tipo = 'arquivo' },
    @{ Id = 'web'; Nome = 'Desenvolvimento Web'; Ferramenta = 'nenhuma'; Alvo = 'web\01_html\01_primeira_pagina.html'; Tipo = 'html' },
    @{ Id = 'redes'; Nome = 'Redes'; Ferramenta = 'nenhuma'; Alvo = 'redes\index.html'; Tipo = 'html' },
    @{ Id = 'ux'; Nome = 'UX e Design'; Ferramenta = 'nenhuma'; Alvo = 'ux_design\00_roteiro_aula_ux_web.html'; Tipo = 'html' },
    @{ Id = 'arduino'; Nome = 'Arduino'; Ferramenta = 'Arduino IDE'; Alvo = 'arduino\01_blink_led\01_blink_led.ino'; Tipo = 'codigo' },
    @{ Id = 'esp32'; Nome = 'ESP32'; Ferramenta = 'Arduino IDE'; Alvo = 'esp32\01_conceitos\07_roteiro_passo_a_passo.html'; Tipo = 'html' },
    @{ Id = 'dados'; Nome = 'Dados e IA'; Ferramenta = 'Python 3'; Alvo = 'dados_ia\01_analise_temperaturas.py'; Tipo = 'arquivo' },
    @{ Id = 'embarcados'; Nome = 'Sistemas embarcados'; Ferramenta = 'GCC e GHDL quando a aula usar VHDL'; Alvo = 'sistemas_embarcados\03_conceitos\01_o_que_e_sistema_embarcado.html'; Tipo = 'html' },
    @{ Id = 'mobile'; Nome = 'Mobile e IoT'; Ferramenta = 'nenhuma'; Alvo = 'mobile_iot\01_conceitos\01_visao_geral_mobile_iot.html'; Tipo = 'html' },
    @{ Id = 'integracao'; Nome = 'Integracao IoT'; Ferramenta = 'Node.js e bibliotecas npm'; Alvo = 'integracao\03_passo_a_passo\01_passo_a_passo_completo.html'; Tipo = 'integracao' }
)

function Escrever-Etapa([string]$numero, [string]$texto) {
    Write-Host ''
    Write-Host "== $numero - $texto ==" -ForegroundColor Cyan
}

function Escolher-Aula {
    Clear-Host
    Write-Host 'PREPARAR UMA AULA' -ForegroundColor Green
    Write-Host 'Escolha o que sera usado hoje:'
    for ($i = 0; $i -lt $Aulas.Count; $i++) {
        Write-Host ("{0,2}. {1,-24} ({2})" -f ($i + 1), $Aulas[$i].Nome, $Aulas[$i].Ferramenta)
    }
    do {
        $resposta = Read-Host 'Digite o numero da aula'
        $numero = 0
        $valido = [int]::TryParse($resposta, [ref]$numero) -and $numero -ge 1 -and $numero -le $Aulas.Count
        if (-not $valido) { Write-Host 'Escolha um numero da lista.' -ForegroundColor Yellow }
    } while (-not $valido)
    return $Aulas[$numero - 1]
}

function Adicionar-AoPath($pasta) {
    $atual = @(
        [Environment]::GetEnvironmentVariable('Path', 'User') -split ';' |
            Where-Object { $_ -and $_.TrimEnd('\') -ine $pasta.TrimEnd('\') }
    )
    [Environment]::SetEnvironmentVariable('Path', (($atual + $pasta) -join ';'), 'User')
    $env:Path = "$pasta;$env:Path"
}

function Testar-Comando([string]$nome) {
    return $null -ne (Get-Command $nome -ErrorAction SilentlyContinue)
}

function Instalar-Gcc {
    if (Testar-Comando 'gcc') {
        Write-Host 'GCC ja esta instalado.'
        return
    }
    $release = Invoke-RestMethod -Uri 'https://api.github.com/repos/brechtsanders/winlibs_mingw/releases/latest' -Headers @{ 'User-Agent' = 'portal-aulas' }
    $pacote = $release.assets | Where-Object { $_.name -match '^winlibs-x86_64-posix-seh-.*\.zip$' } | Select-Object -First 1
    if (-not $pacote) { throw 'O pacote do GCC nao foi encontrado. Tente novamente mais tarde.' }
    $arquivo = Join-Path $env:TEMP $pacote.name
    $pasta = Join-Path $Tools "winlibs-$($release.tag_name)"
    Invoke-WebRequest -Uri $pacote.browser_download_url -OutFile $arquivo
    Expand-Archive -Path $arquivo -DestinationPath $pasta -Force
    Remove-Item $arquivo -Force
    $gcc = Get-ChildItem $pasta -Filter gcc.exe -Recurse | Select-Object -First 1
    if (-not $gcc) { throw 'O GCC foi baixado, mas gcc.exe nao foi encontrado.' }
    Adicionar-AoPath $gcc.DirectoryName
    Write-Host 'GCC instalado.'
}

function Instalar-Node {
    if (Testar-Comando 'node') {
        Write-Host 'Node.js ja esta instalado.'
        return
    }
    $versao = (Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json' |
        Where-Object { $_.lts -and $_.version -like 'v22.*' } |
        Select-Object -First 1).version
    if (-not $versao) { throw 'Nao foi possivel identificar uma versao LTS do Node.js.' }
    $arquivo = Join-Path $env:TEMP "node-$versao.zip"
    $pasta = Join-Path $Tools "node-$versao-win-x64"
    Invoke-WebRequest -Uri "https://nodejs.org/dist/$versao/node-$versao-win-x64.zip" -OutFile $arquivo
    Expand-Archive -Path $arquivo -DestinationPath $Tools -Force
    Remove-Item $arquivo -Force
    Adicionar-AoPath $pasta
    Write-Host 'Node.js instalado.'
}

function Instalar-PorWinget(
    [string]$produto,
    [string]$id,
    [string[]]$comandos,
    [switch]$TodosComandos
) {
    $encontrados = @($comandos | Where-Object { Testar-Comando $_ })
    $pronto = if ($TodosComandos) {
        $comandos.Count -gt 0 -and $encontrados.Count -eq $comandos.Count
    } else {
        $encontrados.Count -gt 0
    }
    if ($pronto) {
        Write-Host "$produto ja esta instalado."
        return
    }
    if (-not (Testar-Comando 'winget')) {
        throw "$produto nao esta instalado e o winget nao esta disponivel. Instale pela Microsoft Store ou pelo site oficial."
    }
    & winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) {
        throw "A instalacao de $produto pelo winget falhou. Codigo $LASTEXITCODE."
    }
    Write-Host "$produto instalado. O terminal atual pode precisar ser reaberto."
}

try {
    if (-not $Trilha) {
        $Aula = Escolher-Aula
    } else {
        $Aula = $Aulas | Where-Object { $_.Id -eq $Trilha } | Select-Object -First 1
        if (-not $Aula) {
            throw "Trilha desconhecida '$Trilha'. Valores validos: $($Aulas.Id -join ', ')."
        }
    }

    Write-Host ''
    Write-Host "AULA SELECIONADA: $($Aula.Nome)" -ForegroundColor Green
    Write-Host "Ferramenta: $($Aula.Ferramenta)"
    Write-Host 'Este preparador nao usa privilgios de administrador.'

    Escrever-Etapa '1/4' 'Baixando ou atualizando as aulas'
    New-Item -ItemType Directory -Path $Base, $Tools, $Destino -Force | Out-Null
    $zip = Join-Path $env:TEMP "portal-aulas-$([guid]::NewGuid()).zip"
    $tmp = Join-Path $env:TEMP "portal-aulas-$([guid]::NewGuid())"
    Invoke-WebRequest -Uri "https://github.com/$Repo/archive/refs/heads/main.zip" -OutFile $zip
    Expand-Archive -Path $zip -DestinationPath $tmp -Force
    $origem = Get-ChildItem $tmp -Directory | Select-Object -First 1
    Copy-Item -Path (Join-Path $origem.FullName '*') -Destination $Destino -Recurse -Force
    Remove-Item $zip -Force
    Remove-Item $tmp -Recurse -Force
    Write-Host "Aulas atualizadas em $Destino"

    Escrever-Etapa '2/4' 'Instalando somente o necessario'
    switch ($Aula.Id) {
        'c-cpp' { Instalar-Gcc }
        'python' { Instalar-PorWinget 'Python 3' 'Python.Python.3.12' @('python', 'py') }
        'dados' { Instalar-PorWinget 'Python 3' 'Python.Python.3.12' @('python', 'py') }
        'java' { Instalar-PorWinget 'Eclipse Temurin JDK 21' 'EclipseAdoptium.Temurin.21.JDK' @('java', 'javac') -TodosComandos }
        { $_ -in 'arduino', 'esp32' } { Instalar-PorWinget 'Arduino IDE' 'ArduinoSA.IDE.stable' @() }
        'integracao' { Instalar-Node }
        'embarcados' { Instalar-Gcc }
    }

    if ($Aula.Id -eq 'integracao') {
        Write-Host 'Instalando dependencias da integracao...'
        Push-Location (Join-Path $Destino 'integracao\02_projeto')
        & npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install falhou. Codigo $LASTEXITCODE." }
        Pop-Location
    }

    Escrever-Etapa '3/4' 'Verificando a aula'
    $arquivo = Join-Path $Destino $Aula.Alvo
    if (-not (Test-Path -LiteralPath $arquivo -PathType Leaf)) {
        throw "O arquivo da aula nao foi encontrado: $arquivo"
    }
    Write-Host "Arquivo encontrado: $($Aula.Alvo)"

    Escrever-Etapa '4/4' 'Abrindo a aula'
    switch ($Aula.Tipo) {
        'html' { Start-Process $arquivo }
        'codigo' {
            $code = Get-Command code -ErrorAction SilentlyContinue
            if ($code) { & $code --reuse-window $arquivo } else { Start-Process $arquivo }
        }
        'integracao' { Start-Process $arquivo }
        'arquivo' {
            & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Destino 'rodar.ps1') $arquivo
            if ($LASTEXITCODE -ne 0) { throw "A execucao do primeiro exemplo falhou. Codigo $LASTEXITCODE." }
        }
    }

    Write-Host ''
    Write-Host 'TUDO PRONTO. A aula foi preparada e aberta.' -ForegroundColor Green
    Write-Host "Pasta do curso: $Destino"
}
catch {
    Write-Host ''
    Write-Host 'NAO FOI POSSIVEL CONCLUIR A PREPARACAO.' -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host 'Confira a conexao, o instalador exibido acima e tente novamente.'
    exit 1
}
