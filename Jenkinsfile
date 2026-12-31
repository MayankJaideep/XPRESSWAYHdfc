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
                    sh 'mvn -B clean verify'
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
                        withEnv(["SCANNER_HOME=${scannerHome}", "JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true"]) {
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

        stage('Deploy to OpenShift') {
            steps {
                withCredentials([
                    string(credentialsId: 'openshift-server', variable: 'OC_SERVER'),
                    string(credentialsId: 'openshift-token', variable: 'OC_TOKEN')
                ]) {
                    sh '''
                        set -e
                        export KUBECONFIG="${WORKSPACE}/.kubeconfig"
                        /opt/homebrew/bin/oc login --server="$OC_SERVER" --token="$OC_TOKEN" >/dev/null
                        /opt/homebrew/bin/oc project mayankjaideep2003-dev

                        /opt/homebrew/bin/oc start-build xpressway-backend --from-dir=./backend --follow
                        /opt/homebrew/bin/oc start-build xpressway-frontend --from-dir=./frontend --follow

                        /opt/homebrew/bin/oc rollout status deployment/xpressway-backend --timeout=5m
                        /opt/homebrew/bin/oc rollout status deployment/xpressway-frontend --timeout=5m
                    '''
                }
            }
            post {
                always {
                    sh 'rm -f "${WORKSPACE}/.kubeconfig"'
                }
            }
        }
    }
}
