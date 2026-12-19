"docker" "flaky tests"
docker_flaky tests

"containerized" "end-to-end testing"
containerized_end-to-end testing

"test environment" "reproducibility" "docker"
test environment_reproducibility_docker

"containers" "test flakiness" "CI"
containers_test flakiness_CI

"environment-related flakiness" OR "environmental flakiness"
environment-related flakiness OR environmental flakiness

"docker compose" "integration testing" OR "end-to-end testing"
docker compose_integration testing OR end-to-end testing

"ephemeral environments" testing CI
ephemeral environments_testing CI

"test isolation" "database" "end-to-end" web
test isolation_database_end-to-end_web

"Testcontainers" OR "testcontainers" testing
Testcontainers OR testcontainers testing

"works on my machine" testing reproducibility container
works on my machine_testing reproducibility container

"mutation testing" "web application" "end-to-end"
mutation testing_web application_endtoend

"mutation testing" "Playwright" OR "Cypress" OR "Selenium"
mutation testing_Playwrigght OR Cyperss OR Selenium

"fault injection" "web application" "regression testing"
fault injection_Web Application_Regression Testing

"bug injection" OR "bug seeding" "test suite effectiveness"
Bug Injection OR Bug Seeding_Test Suite Effectiveness

"seeded faults" "regression test" web
Seeded Faults_Regression Test_Web

"defect detection" "automated testing" "e-commerce"
Defect Detection_Automated Testing_E-Commerce

"mutation score" "GUI testing" OR "E2E tests"
mutation score_GUI testing OR E2E tests

"artificial faults" "web testing" "fault detection"
artificial faults_web testing_fault detection

("Playwright" OR "browser automation") AND ("regression testing" OR "end-to-end testing") AND ("CI/CD" OR "GitHub Actions") 
playwright or browser automation and regression testing or end to end testing and ci cd or github actions

("flaky test*" OR flakiness) AND (e2e OR "web GUI") AND (docker OR container OR environment)
Flaky test or Flakiness and E2E or Web GUI and Docker or Container or Environment

("fault injection" OR "mutation testing" OR "bug seeding") AND ("web application" OR e-commerce) AND ("test effectiveness" OR "defect detection")
Fault Injection OR Mutation Testing OR Bug Seeding And Web Application Or E-Commerce And Test Effectiveness OR Defect Detection 

"pengujian regresi" "Playwright" OR "otomatisasi pengujian" "CI/CD"
Pengujian regresi_Playwright OR Otomatisasi Pengujian_CI CD   (Garuda/SINTA)