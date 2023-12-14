export class Merchant {
    id: number;
    merchantId: string;
    productIdList?: any[];
    selectedProduct?: {
        productId?: any;
        feeHeads?: any[]
    };
}
