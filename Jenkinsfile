pipeline {
    agent any
    stages {
        stage('frontend image build') {
            steps {
                sh 'docker build -t gadgetkartfrontend ./frontend'
            }
        }
        stage('backend image build') {
            steps {
                sh 'docker build -t gadgetkartbackend ./backend'
            }
        }
        stage('network create') {
            steps {
                sh 'docker network create gadgetkartnetwork || true'
            }
        }
        stage('db container run') {
            steps {
                sh 'docker rm -f gadgetkartdb || true'
                sh 'docker run -d -p 3308:3306 --network gadgetkartnetwork --name gadgetkartdb -e MARIADB_ROOT_PASSWORD=root123 -e MARIADB_DATABASE=gadgetkartdb -e MARIADB_USER=gadgetkartuser -e MARIADB_PASSWORD=gadgetkart123 mariadb'
                sh 'sleep 20'
            }
        }
        stage('backend container run') {
            steps {
                sh 'docker rm -f gadgetkart-backend || true'
                sh 'docker run -d -p 5000:5000 --network gadgetkartnetwork --name gadgetkart-backend -e DB_HOST=gadgetkartdb -e DB_PORT=3306 -e DB_NAME=gadgetkartdb -e DB_USER=gadgetkartuser -e DB_PASSWORD=gadgetkart123 gadgetkartbackend'
            }
        }
        stage('frontend container run') {
            steps {
                sh 'docker rm -f gadgetkart-frontend || true'
                sh 'docker run -d -p 3002:80 --network gadgetkartnetwork --name gadgetkart-frontend gadgetkartfrontend'
            }
        }
        stage('deploy to ec2') {
            steps {
                sshagent(['ec2-ssh-key']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no ec2-user@32.237.0.5 "mkdir -p ~/gadgetkart"
                        scp -o StrictHostKeyChecking=no -r frontend backend ec2-user@32.237.0.5:~/gadgetkart/
                        ssh -o StrictHostKeyChecking=no ec2-user@32.237.0.5 << 'EOF'
                            set -e
                            cd ~/gadgetkart
                            docker build -t gadgetkartfrontend ./frontend
                            docker build -t gadgetkartbackend ./backend
                            docker network create gadgetkartnetwork || true
                            docker start gadgetkartdb || true
                            if ! docker ps -a --format '{{.Names}}' | grep -qx gadgetkartdb; then
                                docker run -d -p 3308:3306 --network gadgetkartnetwork --name gadgetkartdb -e MARIADB_ROOT_PASSWORD=root123 -e MARIADB_DATABASE=gadgetkartdb -e MARIADB_USER=gadgetkartuser -e MARIADB_PASSWORD=gadgetkart123 mariadb
                                sleep 20
                            fi
                            docker rm -f gadgetkart-backend || true
                            docker run -d -p 5000:5000 --network gadgetkartnetwork --name gadgetkart-backend -e DB_HOST=gadgetkartdb -e DB_PORT=3306 -e DB_NAME=gadgetkartdb -e DB_USER=gadgetkartuser -e DB_PASSWORD=gadgetkart123 gadgetkartbackend
                            docker rm -f gadgetkart-frontend || true
                            docker run -d -p 3002:80 --network gadgetkartnetwork --name gadgetkart-frontend gadgetkartfrontend
                            docker ps
EOF
                    '''
                }
            }
        }
    }
    post {
        success {
            echo 'Frontend URL: http://32.237.0.5:3002'
        }
    }
}