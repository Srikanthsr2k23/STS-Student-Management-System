
@IsTest
private class STSExternalApiServiceTest {

    private class ExternalApiMock implements HttpCalloutMock {

        public HttpResponse respond(HttpRequest request) {

            System.assertEquals(
                'GET',
                request.getMethod()
            );

            System.assertEquals(
                'callout:JSONPlaceholder/users/1',
                request.getEndpoint()
            );

            HttpResponse response = new HttpResponse();
            response.setStatusCode(200);
            response.setHeader(
                'Content-Type',
                'application/json'
            );

            response.setBody(
                '{"id":1,' +
                '"name":"Leanne Graham",' +
                '"username":"Bret",' +
                '"email":"leanne@example.com",' +
                '"phone":"123-456-7890",' +
                '"website":"example.com",' +
                '"company":{"name":"Romaguera-Crona"}}'
            );

            return response;
        }
    }

    @IsTest
    static void testGetExternalUser() {

        Test.setMock(
            HttpCalloutMock.class,
            new ExternalApiMock()
        );

        Test.startTest();

        STSExternalApiService.ExternalUserResponse result =
            STSExternalApiService.getExternalUser();

        Test.stopTest();

        System.assertEquals(1, result.id);
        System.assertEquals('Leanne Graham', result.name);
        System.assertEquals('leanne@example.com', result.email);
        System.assertEquals('Romaguera-Crona', result.companyName);
    }
}
