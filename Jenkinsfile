pipeline {
    agent any

    options {
        timestamps()
    }

    tools {
        nodejs 'NodeJS'
    }

    environment {
        JAVA_HOME = '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home'
        PATH      = "${JAVA_HOME}/bin:/opt/homebrew/bin:${env.PATH}"
    }

    stages {
        stage('Backend Build & Test') {
            steps {
                dir('backend') {
                    sh 'mvn -B clean package -DskipTests'
                }
            }
        }

        stage('Frontend Lint & Build') {
            steps {
                dir('frontend') {
                    sh '''
                      npm ci
                      npm run lint
                      npm run build
                    '''
                }
            }
        }

        stage('SonarQube Cloud Scan') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'
                    withSonarQubeEnv('SonarQube Cloud') {
                        withEnv(["SCANNER_HOME=${scannerHome}"]) {
                            sh '''
                              "$SCANNER_HOME/bin/sonar-scanner" \
                                -Dsonar.host.url="$SONAR_HOST_URL" \
                                -Dsonar.token="$SONAR_AUTH_TOKEN" \
                                -Dsonar.qualitygate.wait=true \
                                -Dsonar.qualitygate.timeout=300
                            '''
                        }
                    }
                }
            }
        }
    }
}
