export interface TreeNode2 {
    name: string;
    age?: string;
    deceased?: boolean;
    relationship?: string;
    minor?: boolean;
    mobileNumber?: string;
    hideChildren?: boolean;
    onClick?: () => void;
    cssClass?: string;
    css?: string;
    children: TreeNode2[];
    isChildrenVisile: boolean;
    custodian?: Custodian;
    image?: string;
    gender: string;
}
export interface Custodian {
    name: string;
    age: string;
    relationship: string;
    phoneNumber: string;
}

export interface TreeNode {
    // Node

    children: TreeNode[];
    hideChildren?: boolean;
    onClick?: () => void;
    // CSS (used for custom styling of individual nodes)
    cssClass?: string;
    css?: string;
}

export interface MyTreeNode extends TreeNode {
    name: string;
    description?: string;
    image?: string;
    children: MyTreeNode[];
}


export interface MyTreeNode2 {
    name?: string;
    age?: string;
    deceased?: boolean;
    relationship?: string;
    minor?: boolean;
    mobileNumber?: string;
    hideChildren?: boolean;
    onClick?: () => void;
    cssClass?: string;
    css?: string;
    image?: string
    isChildrenVisible: boolean;
    children: TreeNode2[];
    descendent: DescentdentInfo;
    spouse: DescentdentInfo;
}


export class DescentdentInfo {
    constructor() {
        this.name = "";
        this.age = 0;
        this.css = "",
            this.relationship = "";
        this.gender = "";
    }
    relationship: string
    css: string;
    name: string;
    age: number;
    gender: string;
}