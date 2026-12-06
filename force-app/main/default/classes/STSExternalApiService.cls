
public with sharing class STSExternalApiService {

    public class ExternalUserResponse {
        @AuraEnabled public Integer id;
        @AuraEnabled public String name;
        @AuraEnabled public String username;
        @AuraEnabled public String email;
        @AuraEnabled public String phone;
        @AuraEnabled public String website;
        @AuraEnabled public String companyName;
    }

    @AuraEnabled
    public static ExternalUserResponse getExternalUser() {

        Http http = new Http();
        HttpRequest request = new HttpRequest();

        request.setEndpoint(
            'callout:JSONPlaceholder/users/1'
        );
        request.setMethod('GET');
        request.setHeader(
            'Accept',
            'application/json'
        );
        request.setTimeout(20000);

        HttpResponse response = http.send(request);

        if (response.getStatusCode() != 200) {
            throw new AuraHandledException(
                'External API failed. HTTP Status: ' +
                response.getStatusCode()
            );
        }

        Map<String, Object> data =
            (Map<String, Object>) JSON.deserializeUntyped(
                response.getBody()
            );

        ExternalUserResponse result =
            new ExternalUserResponse();

        result.id = (Integer) data.get('id');
        result.name = (String) data.get('name');
        result.username = (String) data.get('username');
        result.email = (String) data.get('email');
        result.phone = (String) data.get('phone');
        result.website = (String) data.get('website');

        Map<String, Object> company =
            (Map<String, Object>) data.get('company');

        if (company != null) {
            result.companyName =
                (String) company.get('name');
        }

        return result;
    }
}
