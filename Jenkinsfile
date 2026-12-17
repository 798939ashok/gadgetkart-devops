pipeline{
    agent any
        stages{
            stage('frontend image build'){
                steps{
                    sh 'docker build -t gadgetkartfrontend .'
                }
            }
            stage('backend image build'){
                steps{
                    sh 'docker build -t gadgetkartbackend .'
                }
            }
            stage('network create'){
                steps{
                    sh 'docker network create gadgetkartnetwork'
                }
            }
            stage('db container run'){
                steps{
                    sh 'docker run -d -p 3308:3306 --network gadgetkartnetwork --name gadgetkartdb -e MARIADB_ROOT_PASSWORD=root123 -e MARIADB_DATABASE=gadgetkartdb -e MARIADB_USER=gadgetkartuser -e MARIADB_PASSWORD=gadgetkart123 mariadb'
                }
            }
            stage('backend container run'){
                steps{
                    sh 'docker run -d -p 5000:5000 --network gadgetkartnetwork  --name gadgetkart-backend -e DB_HOST=gadgetkartdb -e DB_PORT=3306 -e DB_NAME=gadgetkartdb -e DB_USER=gadgetkartuser -e DB_PASSWORD=gadgetkart123 gadgetkartbackend'
                }
            }
            stage('frontend container run'){
                steps{
                    sh 'docker run -d -p 3002:80 --network gadgetkartnetwork --name gadgetkart-frontend gadgetkartfrontend'
                }
            }
            post{
                success{
                    echo 'pipeline completed successfully'
                }
                failure{
                    echo 'pipeline failed'
                }
            }
        }
    }
