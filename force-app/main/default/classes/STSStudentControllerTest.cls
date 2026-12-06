
@IsTest
private class STSStudentControllerTest {

    @IsTest
    static void testGetStudents() {

        List<STS_Student__c> students =
            new List<STS_Student__c>();

        students.add(new STS_Student__c(
            First_Name__c = 'Aarav',
            Last_Name__c = 'Sharma',
            Email__c = 'aarav.test@example.com',
            Phone__c = '9876501001',
            Admission_Date__c = Date.newInstance(2026, 1, 15),
            Student_Status__c = 'Active'
        ));

        students.add(new STS_Student__c(
            First_Name__c = 'Ananya',
            Last_Name__c = 'Rao',
            Email__c = 'ananya.test@example.com',
            Phone__c = '9876501002',
            Admission_Date__c = Date.newInstance(2026, 1, 15),
            Student_Status__c = 'Active'
        ));

        insert students;

        Test.startTest();

        List<STS_Student__c> allStudents =
            STSStudentController.getStudents(null);

        List<STS_Student__c> searchResults =
            STSStudentController.getStudents('Aarav');

        Test.stopTest();

        System.assert(allStudents.size() >= 2);
        System.assertEquals(1, searchResults.size());
        System.assertEquals(
            'Aarav',
            searchResults[0].First_Name__c
        );
    }
}
