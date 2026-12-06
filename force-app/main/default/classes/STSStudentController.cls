
public with sharing class STSStudentController {

    @AuraEnabled(cacheable=true)
    public static List<STS_Student__c> getStudents(String searchKey) {

        if (String.isBlank(searchKey)) {
            return [
                SELECT Id, Name, First_Name__c, Last_Name__c,
                       Email__c, Phone__c, Admission_Date__c,
                       Student_Status__c
                FROM STS_Student__c
                ORDER BY CreatedDate DESC
                LIMIT 200
            ];
        }

        String searchPattern = '%' + searchKey.trim() + '%';

        return [
            SELECT Id, Name, First_Name__c, Last_Name__c,
                   Email__c, Phone__c, Admission_Date__c,
                   Student_Status__c
            FROM STS_Student__c
            WHERE First_Name__c LIKE :searchPattern
               OR Last_Name__c LIKE :searchPattern
               OR Email__c LIKE :searchPattern
            ORDER BY CreatedDate DESC
            LIMIT 200
        ];
    }
}
