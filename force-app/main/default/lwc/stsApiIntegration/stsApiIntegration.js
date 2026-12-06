
import { LightningElement } from 'lwc';

import getExternalUser
    from '@salesforce/apex/STSExternalApiService.getExternalUser';

export default class StsApiIntegration extends LightningElement {

    userData;
    errorMessage;
    isLoading = false;

    async handleFetch() {

        this.isLoading = true;
        this.errorMessage = undefined;
        this.userData = undefined;

        try {
            this.userData = await getExternalUser();

        } catch (error) {
            this.errorMessage =
                error?.body?.message ||
                error?.message ||
                'Unable to fetch external API data';

        } finally {
            this.isLoading = false;
        }
    }
}
