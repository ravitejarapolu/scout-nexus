import { parseString } from 'xml2js';
import { ApiCredential } from '@prisma/client';
import { format, startOfYear, endOfMonth, subMonths, startOfMonth } from 'date-fns';

interface UnitData {
    siteID: string;
    siteName: string;
    [key: string]: any; // For all other unit fields
}

interface GLCodeData {
    [key: string]: any; // For all GL code fields
}

export class RealPageAPI {
    private credentials: ApiCredential;

    constructor(credentials: ApiCredential) {
        this.credentials = credentials;
    }

    async getUnitList(siteID: string): Promise<string | null> {
        const url = "https://gateway.rpx.realpage.com/RPXGateway/partner/EntAPISuite/EntAPISuite.svc";

        const headers = {
            "SOAPAction": '"http://tempuri.org/IRPXService/unitlist"',
            "Content-Type": "text/xml"
        };

        const payload = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
    <soapenv:Header/>
    <soapenv:Body>
        <tem:unitlist>
            <tem:auth>
                <tem:pmcid>${this.credentials.pmcid}</tem:pmcid>
                <tem:siteid>${siteID}</tem:siteid>
                <tem:username>${this.credentials.userId}</tem:username>
                <tem:password>${this.credentials.userPass}</tem:password>
                <tem:licensekey>${this.credentials.apikeyEnt}</tem:licensekey>
                <tem:system>OneSite</tem:system>
            </tem:auth>
            <tem:getunitlist>
                <tem:ExtensionData/>
                <tem:buildingnumber></tem:buildingnumber>
            </tem:getunitlist>
        </tem:unitlist>
    </soapenv:Body>
</soapenv:Envelope>`;

        try {
            console.log(`🔍 Making SOAP request to RealPage API:`);
            console.log(`URL: ${url}`);
            console.log(`Site ID: ${siteID}`);
            console.log(`PMC ID: ${this.credentials.pmcid}`);
            console.log(`Username: ${this.credentials.userId}`);
            console.log(`System: OneSite`);

            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: payload
            });

            console.log(`📡 Response status: ${response.status}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const xmlResponse = await response.text();

            // Check if response contains a SOAP fault
            if (xmlResponse.includes('<s:Fault>') || xmlResponse.includes('<soap:Fault>') || xmlResponse.includes('<soapenv:Fault>')) {
                console.error(`❌ SOAP Fault detected in response:`);
                console.error(xmlResponse);

                // Try to parse the fault for better error message
                try {
                    const faultData = await new Promise<any>((resolve, reject) => {
                        parseString(xmlResponse, { explicitArray: false }, (err: any, result: any) => {
                            if (err) {
                                reject(err);
                            } else {
                                resolve(result);
                            }
                        });
                    });

                    const fault = faultData['s:Envelope']?.['s:Body']?.['s:Fault'] ||
                        faultData['soapenv:Envelope']?.['soapenv:Body']?.['soapenv:Fault'];
                    if (fault) {
                        const faultCode = fault.faultcode;
                        const faultString = fault.faultstring?._ || fault.faultstring; // Handle both string and object formats
                        const detail = fault.detail?.RPXApplicationFault;

                        console.error(`Fault Code: ${faultCode}`);
                        console.error(`Fault String: ${faultString}`);
                        if (detail) {
                            console.error(`Custom Message: ${detail.CustomMessage}`);
                            console.error(`Exception Message: ${detail.ExceptionMessage}`);
                        }

                        const errorMessage = `SOAP Fault: ${faultString} - ${detail?.CustomMessage || ''}`;
                        console.error(`Throwing error: ${errorMessage}`);
                        throw new Error(errorMessage);
                    }
                } catch (parseError) {
                    console.error('Failed to parse SOAP fault:', parseError);
                }

                throw new Error('RealPage API returned a SOAP fault. Check credentials and site ID.');
            }

            console.log(`✅ SOAP response received successfully`);
            console.log(`Response length: ${xmlResponse.length} characters`);

            return xmlResponse;
        } catch (error) {
            console.error(`❌ Error calling RealPage API for siteID ${siteID}:`, error);
            return null;
        }
    }

    async parseUnitsFromResponse(xmlResponse: string, siteID: string, siteName: string): Promise<UnitData[]> {
        try {
            console.log(`📊 Parsing XML response for siteID: ${siteID}`);

            // Parse XML to JSON
            const responseDict = await new Promise<any>((resolve, reject) => {
                parseString(xmlResponse, { explicitArray: false }, (err: any, result: any) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(result);
                    }
                });
            });

            console.log(`📋 Parsed XML structure:`, Object.keys(responseDict));

            // Navigate through the response structure - handle both s: and soapenv: namespaces
            const envelope = responseDict["s:Envelope"] || responseDict["soapenv:Envelope"];
            if (!envelope) {
                console.log(`❌ SiteID ${siteID}: No envelope found`);
                return [];
            }

            const body = envelope["s:Body"] || envelope["soapenv:Body"];
            if (!body) {
                console.log(`❌ SiteID ${siteID}: No body found`);
                return [];
            }

            const unitlistResponse = body["unitlistResponse"];
            if (!unitlistResponse) {
                console.log(`❌ SiteID ${siteID}: No unitlistResponse found`);
                return [];
            }

            const unitlistResult = unitlistResponse["unitlistResult"];
            if (!unitlistResult) {
                console.log(`❌ SiteID ${siteID}: No unitlistResult found`);
                return [];
            }

            const unitList = unitlistResult["UnitList"];
            if (!unitList) {
                console.log(`❌ SiteID ${siteID}: No UnitList found`);
                return [];
            }

            const units = unitList["Unit"];
            if (!units) {
                console.log(`❌ SiteID ${siteID}: No units found`);
                return [];
            }

            // Ensure units is an array
            const unitsArray = Array.isArray(units) ? units : [units];

            console.log(`📊 Found ${unitsArray.length} units for siteID ${siteID}`);

            // Convert units to list of dictionaries
            const unitDicts: UnitData[] = unitsArray.map((unit: any) => {
                const unitData: UnitData = {
                    siteID: siteID,
                    siteName: siteName
                };

                // Add all unit fields to the dictionary
                for (const [key, value] of Object.entries(unit)) {
                    unitData[key] = value;
                }

                return unitData;
            });

            console.log(`✅ Successfully parsed ${unitDicts.length} units for siteID ${siteID}`);
            if (unitDicts.length > 0) {
                console.log(`Sample unit keys:`, Object.keys(unitDicts[0]));
            }

            return unitDicts;
        } catch (error) {
            console.error(`❌ Error parsing XML for siteID ${siteID}:`, error);
            return [];
        }
    }

    async getGLCodesList(offset: number = 0, pageSize: number = 100): Promise<string | null> {
        const url = "https://api.realpage.com/accounting/gl/accounts";

        const headers = {
            "Content-Type": "application/xml",
            "apikey": this.credentials.apikeyAcc,
            "Accept": "application/xml"
        };

        const payload = `<?xml version="1.0" encoding="UTF-8"?>
<request>
    <control>
        <senderid></senderid>
        <password></password>
        <controlid>123456</controlid>
        <uniqueid>false</uniqueid>
        <dtdversion>3.0</dtdversion>
        <includewhitespace>false</includewhitespace>
    </control>
    <operation>
        <authentication>
            <login>
                <userid>${this.credentials.userId}</userid>
                <companyid>${this.credentials.companyId}</companyid>
                <password>${this.credentials.userPass}</password>
            </login>
        </authentication>
        <content>
            <function controlid="123456">
                <query>
                    <object>GLACCOUNT</object>
                    <select>
                        <field>ACCOUNTNO</field>
                        <field>TITLE</field>
                    </select>
                    <filter>
                        <or>
                            <like>
                                <field>TITLE</field>
                                <value>R &amp; M%</value>
                            </like>
                            <like>
                                <field>TITLE</field>
                                <value>%R&amp;M%</value>
                            </like>
                            <like>
                                <field>TITLE</field>
                                <value>RR%</value>
                            </like>
                        </or>
                    </filter>
                    <pagesize>${pageSize}</pagesize>
                    <offset>${offset}</offset>
                </query>
            </function>
        </content>
    </operation>
</request>`;

        try {
            console.log(`🔍 Making XML request to RealPage API for GL Codes:`);
            console.log(`URL: ${url}`);
            console.log(`User ID: ${this.credentials.userId}`);
            console.log(`Company ID: ${this.credentials.companyId}`);
            console.log(`Offset: ${offset}, Page Size: ${pageSize}`);

            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: payload
            });

            console.log(`📡 GL Codes Response status: ${response.status}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const xmlResponse = await response.text();

            // Check if response contains an error
            if (xmlResponse.includes('<status>error</status>') || xmlResponse.includes('<error>')) {
                console.error(`❌ Error detected in GL Codes response:`);
                console.error(xmlResponse);
                throw new Error('RealPage API returned an error. Check credentials and request format.');
            }

            console.log(`✅ GL Codes XML response received successfully`);
            console.log(`Response length: ${xmlResponse.length} characters`);

            return xmlResponse;
        } catch (error) {
            console.error(`❌ Error calling RealPage API for GL Codes:`, error);
            return null;
        }
    }

    async parseGLCodesFromResponse(xmlResponse: string): Promise<{ glCodes: GLCodeData[], totalCount: number, count: number, numRemaining: number }> {
        try {
            console.log(`📊 Parsing XML response for GL Codes`);

            // Parse XML to JSON
            const responseDict = await new Promise<any>((resolve, reject) => {
                parseString(xmlResponse, { explicitArray: false }, (err: any, result: any) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(result);
                    }
                });
            });

            console.log(`📋 Parsed XML structure:`, Object.keys(responseDict));

            // Navigate through the response structure
            const response = responseDict["response"];
            if (!response) {
                console.log(`❌ No response found`);
                return { glCodes: [], totalCount: 0, count: 0, numRemaining: 0 };
            }

            const operation = response["operation"];
            if (!operation) {
                console.log(`❌ No operation found`);
                return { glCodes: [], totalCount: 0, count: 0, numRemaining: 0 };
            }

            const result = operation["result"];
            if (!result) {
                console.log(`❌ No result found`);
                return { glCodes: [], totalCount: 0, count: 0, numRemaining: 0 };
            }

            const data = result["data"];
            if (!data) {
                console.log(`❌ No data found`);
                return { glCodes: [], totalCount: 0, count: 0, numRemaining: 0 };
            }

            // Extract pagination info
            const totalCount = parseInt(data.$.totalcount || '0');
            const count = parseInt(data.$.count || '0');
            const numRemaining = parseInt(data.$.numremaining || '0');

            console.log(`📊 Pagination info: totalCount=${totalCount}, count=${count}, numRemaining=${numRemaining}`);

            const glAccounts = data["GLACCOUNT"];
            if (!glAccounts) {
                console.log(`❌ No GLACCOUNT entries found`);
                return { glCodes: [], totalCount, count, numRemaining };
            }

            // Ensure glAccounts is an array
            const glAccountsArray = Array.isArray(glAccounts) ? glAccounts : [glAccounts];

            console.log(`📊 Found ${glAccountsArray.length} GL codes in this page`);

            // Convert GL accounts to list of dictionaries
            const glCodeDicts: GLCodeData[] = glAccountsArray.map((account: any) => {
                const glCodeData: GLCodeData = {};

                // Add all account fields to the dictionary
                for (const [key, value] of Object.entries(account)) {
                    glCodeData[key] = value;
                }

                return glCodeData;
            });

            console.log(`✅ Successfully parsed ${glCodeDicts.length} GL codes`);
            if (glCodeDicts.length > 0) {
                console.log(`Sample GL code keys:`, Object.keys(glCodeDicts[0]));
            }

            return { glCodes: glCodeDicts, totalCount, count, numRemaining };
        } catch (error) {
            console.error(`❌ Error parsing XML for GL Codes:`, error);
            return { glCodes: [], totalCount: 0, count: 0, numRemaining: 0 };
        }
    }

    // Helper method to get all GL codes with pagination
    async getAllGLCodes(): Promise<GLCodeData[]> {
        let allGlCodes: GLCodeData[] = []
        let offset = 0
        const pageSize = 100
        let hasMorePages = true

        while (hasMorePages) {
            console.log(`📄 Fetching page with offset ${offset}`)

            // Get page of GL codes
            const pageResponse = await this.getGLCodesList(offset, pageSize)

            if (!pageResponse) {
                throw new Error(`Failed to get GL codes page at offset ${offset}`)
            }

            // Parse the page response
            const parsedPage = await this.parseGLCodesFromResponse(pageResponse)

            console.log(`📊 Page ${offset / pageSize + 1}: ${parsedPage.glCodes.length} GL codes (${parsedPage.numRemaining} remaining)`)

            // Add GL codes from this page
            allGlCodes = allGlCodes.concat(parsedPage.glCodes)

            // Check if there are more pages
            hasMorePages = parsedPage.numRemaining > 0
            offset += pageSize

            // Safety check to prevent infinite loops
            if (offset > 10000) {
                console.warn("⚠️ Reached maximum offset limit, stopping pagination")
                break
            }
        }

        console.log(`✅ Successfully fetched ${allGlCodes.length} total GL codes across all pages`)
        return allGlCodes
    }

    /**
     * Get budget data for specific GL codes and location
     */
    async getBudgetData(glCodes: string[], locationId: string, periodType: 'YTD' | 'MONTHLY' = 'YTD'): Promise<string | null> {
        const url = "https://api.realpage.com/accounting/gl/budgets";

        // Dynamic date ranges based on current date
        let startDate, endDate;
        const currentDate = new Date();
        
        if (periodType === 'YTD') {
            // YTD: Start of current year to end of previous month
            const yearStart = startOfYear(currentDate);
            const previousMonthEnd = endOfMonth(subMonths(currentDate, 1));
            startDate = format(yearStart, 'M/d/yyyy');
            endDate = format(previousMonthEnd, 'M/d/yyyy');
        } else {
            // Monthly: Start of current month to current date
            const monthStart = startOfMonth(currentDate);
            const monthEnd = currentDate; // Use current date, not end of month
            startDate = format(monthStart, 'M/d/yyyy');
            endDate = format(monthEnd, 'M/d/yyyy');
        }

        // Build the GL codes values for the XML
        const glCodeValues = glCodes.map(code => `<value>${code}</value>`).join('\n                                ');

        const headers = {
            "Content-Type": "application/xml",
            "apikey": this.credentials.apikeyAcc,
            "Accept": "application/xml"
        };

        const payload = `<?xml version="1.0" encoding="UTF-8"?>
<request>
    <control>
        <senderid></senderid>
        <password></password>
        <controlid>123456</controlid>
        <uniqueid>false</uniqueid>
        <dtdversion>3.0</dtdversion>
        <includewhitespace>false</includewhitespace>
    </control>
    <operation>
        <authentication>
            <login>
                <userid>${this.credentials.userId}</userid>
                <companyid>${this.credentials.companyId}</companyid>
                <password>${this.credentials.userPass}</password>
            </login>
        </authentication>
        <content>
            <function controlid="123456">
                <query>
                    <object>GLBUDGETITEM</object>
                    <select>
                        <field>BUDGETID</field>
                        <field>ACCT_NO</field>
                        <field>ACCTTITLE</field>
                        <field>LOCATION_NO</field>
                        <sum>AMOUNT</sum>
                    </select>
                    <filter>
                        <and>
                            <between>
                                <field>PSTARTDATE</field>
                                <value>${startDate}</value>
                                <value>${endDate}</value>
                            </between>
                            <equalto>
                                <field>BUDGETID</field>
                                <value>Budget</value>
                            </equalto>
                            <in>
                                <field>ACCT_NO</field>
                                ${glCodeValues}
                            </in>
                            <equalto>
                                <field>LOCATION_NO</field>
                                <value>${locationId}</value>
                            </equalto>
                        </and>
                    </filter>
                    <pagesize>2000</pagesize>
                </query>
            </function>
        </content>
    </operation>
</request>`;

        try {
            console.log(`🔍 Making budget API request for location ${locationId} with ${glCodes.length} GL codes (${periodType}):`)
            console.log(`📅 Period: ${startDate} to ${endDate}`)

            const response = await fetch(url, {
                method: 'POST',
                headers,
                body: payload
            });

            if (!response.ok) {
                console.error(`❌ Budget API request failed:`, response.status, response.statusText);
                return null;
            }

            const responseText = await response.text();
            console.log(`✅ Budget API response received, length: ${responseText.length}`);
            return responseText;

        } catch (error) {
            console.error(`❌ Budget API request error:`, error);
            return null;
        }
    }

    /**
     * Parse budget data from XML response
     */
    async parseBudgetFromResponse(xmlResponse: string): Promise<{ budgetData: any[], totalCount: number }> {
        return new Promise((resolve, reject) => {
            parseString(xmlResponse, { explicitArray: false }, (err, result) => {
                if (err) {
                    console.error(`❌ Failed to parse budget XML:`, err);
                    reject(err);
                    return;
                }

                try {
                    const response = result?.response;
                    if (!response) {
                        console.error(`❌ No response found in budget XML`);
                        resolve({ budgetData: [], totalCount: 0 });
                        return;
                    }

                    const operation = response.operation;
                    if (!operation || !operation.result) {
                        console.error(`❌ No operation result found in budget XML`);
                        resolve({ budgetData: [], totalCount: 0 });
                        return;
                    }

                    const data = operation.result?.data;
                    if (!data) {
                        console.error(`❌ No data found in budget XML`);
                        resolve({ budgetData: [], totalCount: 0 });
                        return;
                    }

                    // Extract budget items
                    let budgetItems = data.GLBUDGETITEM || [];
                    
                    // Ensure it's an array
                    if (!Array.isArray(budgetItems)) {
                        budgetItems = budgetItems ? [budgetItems] : [];
                    }

                    console.log(`📊 Parsed ${budgetItems.length} budget items from XML response`);

                    resolve({
                        budgetData: budgetItems,
                        totalCount: budgetItems.length
                    });

                } catch (parseError) {
                    console.error(`❌ Error parsing budget data:`, parseError);
                    reject(parseError);
                }
            });
        });
    }

    /**
     * Get actual spend data for specific GL codes and location
     */
    async getActualSpendData(glCodes: string[], locationId: string, periodType: 'YTD' | 'MONTHLY' = 'YTD'): Promise<string | null> {
        const url = "https://api.realpage.com/accounting/gl/gldetails";

        // Dynamic date ranges based on current date
        let startDate, endDate;
        const currentDate = new Date();
        
        if (periodType === 'YTD') {
            // YTD: Start of current year to end of previous month
            const yearStart = startOfYear(currentDate);
            const previousMonthEnd = endOfMonth(subMonths(currentDate, 1));
            startDate = format(yearStart, 'M/d/yyyy');
            endDate = format(previousMonthEnd, 'M/d/yyyy');
        } else {
            // Monthly: Start of current month to current date
            const monthStart = startOfMonth(currentDate);
            const monthEnd = currentDate; // Use current date, not end of month
            startDate = format(monthStart, 'M/d/yyyy');
            endDate = format(monthEnd, 'M/d/yyyy');
        }

        // Build the GL codes values for the XML
        const glCodeValues = glCodes.map(code => `<value>${code}</value>`).join('\n                                ');

        const headers = {
            "Content-Type": "application/xml",
            "apikey": this.credentials.apikeyAcc,
            "Accept": "application/xml"
        };

        const payload = `<?xml version="1.0" encoding="UTF-8"?>
<request>
    <control>
        <senderid></senderid>
        <password></password>
        <controlid>123456</controlid>
        <uniqueid>false</uniqueid>
        <dtdversion>3.0</dtdversion>
        <includewhitespace>false</includewhitespace>
    </control>
    <operation>
        <authentication>
            <login>
                <userid>${this.credentials.userId}</userid>
                <companyid>${this.credentials.companyId}</companyid>
                <password>${this.credentials.userPass}</password>
            </login>
        </authentication>
        <content>
            <function controlid="123456">
                <query>
                    <object>GLDETAIL</object>
                    <select>
                        <field>LOCATIONID</field>
                        <field>ACCOUNTNO</field>
                        <field>ACCOUNTTITLE</field>
                        <sum>AMOUNT</sum>
                    </select>
                    <filter>
                        <and>
                            <equalto>
                                <field>BOOKID</field>
                                <value>CASH</value>
                            </equalto>
                            <equalto>
                                <field>LOCATIONID</field>
                                <value>${locationId}</value>
                            </equalto>
                            <in>
                                <field>ACCOUNTNO</field>
                                ${glCodeValues}
                            </in>
                            <between>
                                <field>BATCH_DATE</field>
                                <value>${startDate}</value>
                                <value>${endDate}</value>
                            </between>
                        </and>
                    </filter>
                    <pagesize>2000</pagesize>
                </query>
            </function>
        </content>
    </operation>
</request>`;

        try {
            console.log(`🔍 Making actual spend API request for location ${locationId} with ${glCodes.length} GL codes (${periodType}):`)
            console.log(`📅 Period: ${startDate} to ${endDate}`)

            const response = await fetch(url, {
                method: 'POST',
                headers,
                body: payload
            });

            if (!response.ok) {
                console.error(`❌ Actual spend API request failed:`, response.status, response.statusText);
                return null;
            }

            const responseText = await response.text();
            console.log(`✅ Actual spend API response received, length: ${responseText.length}`);
            return responseText;

        } catch (error) {
            console.error(`❌ Actual spend API request error:`, error);
            return null;
        }
    }

    /**
     * Parse actual spend data from XML response
     */
    async parseActualSpendFromResponse(xmlResponse: string): Promise<{ actualSpendData: any[], totalCount: number }> {
        return new Promise((resolve, reject) => {
            parseString(xmlResponse, { explicitArray: false }, (err, result) => {
                if (err) {
                    console.error(`❌ Failed to parse actual spend XML:`, err);
                    reject(err);
                    return;
                }

                try {
                    const response = result?.response;
                    if (!response) {
                        console.error(`❌ No response found in actual spend XML`);
                        resolve({ actualSpendData: [], totalCount: 0 });
                        return;
                    }

                    const operation = response.operation;
                    if (!operation || !operation.result) {
                        console.error(`❌ No operation result found in actual spend XML`);
                        resolve({ actualSpendData: [], totalCount: 0 });
                        return;
                    }

                    const data = operation.result?.data;
                    if (!data) {
                        console.error(`❌ No data found in actual spend XML`);
                        resolve({ actualSpendData: [], totalCount: 0 });
                        return;
                    }

                    // Extract actual spend items
                    let spendItems = data.GLDETAIL || [];
                    
                    // Ensure it's an array
                    if (!Array.isArray(spendItems)) {
                        spendItems = spendItems ? [spendItems] : [];
                    }

                    console.log(`📊 Parsed ${spendItems.length} actual spend items from XML response`);

                    resolve({
                        actualSpendData: spendItems,
                        totalCount: spendItems.length
                    });

                } catch (parseError) {
                    console.error(`❌ Error parsing actual spend data:`, parseError);
                    reject(parseError);
                }
            });
        });
    }
}

// Legacy function exports for backward compatibility
export async function getUnitList(siteID: string, credentials: ApiCredential): Promise<string | null> {
    const api = new RealPageAPI(credentials);
    return api.getUnitList(siteID);
}

export async function parseUnitsFromResponse(xmlResponse: string, siteID: string, siteName: string): Promise<UnitData[]> {
    const api = new RealPageAPI({} as ApiCredential); // Dummy credentials for parsing
    return api.parseUnitsFromResponse(xmlResponse, siteID, siteName);
}

export async function getGLCodesList(userId: string, userPass: string, companyId: string, apiKey: string, offset: number = 0, pageSize: number = 100): Promise<string | null> {
    const credentials = {
        userId,
        userPass,
        companyId,
        apikeyAcc: apiKey
    } as ApiCredential;
    const api = new RealPageAPI(credentials);
    return api.getGLCodesList(offset, pageSize);
}

export async function parseGLCodesFromResponse(xmlResponse: string): Promise<{ glCodes: GLCodeData[], totalCount: number, count: number, numRemaining: number }> {
    const api = new RealPageAPI({} as ApiCredential); // Dummy credentials for parsing
    return api.parseGLCodesFromResponse(xmlResponse);
}