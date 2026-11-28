// Example Jenkins pipeline for the same suite (the project itself runs in GitHub Actions).
// Requires the Docker Pipeline and JUnit plugins.
pipeline {
  agent { docker { image 'node:22' } }

  parameters {
    choice(name: 'SUITE', choices: ['all', 'smoke', 'regression'], description: 'Which tests to run')
  }

  environment {
    CI = 'true'
  }

  stages {
    stage('Install') {
      steps { sh 'npm ci' }
    }
    stage('Type check') {
      steps { sh 'npm run typecheck' }
    }
    stage('API tests') {
      steps {
        script {
          def grep = params.SUITE == 'all' ? '' : "--grep @${params.SUITE}"
          sh "npx playwright test ${grep}"
        }
      }
    }
  }

  post {
    always {
      junit 'test-results/junit.xml'
      archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
    }
  }
}
