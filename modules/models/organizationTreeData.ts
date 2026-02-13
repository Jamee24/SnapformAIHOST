export interface TreeNode {
    // Node
    children: TreeNode[];
    hideChildren?: boolean;
    // CSS (used for custom styling of individual nodes)
    cssClass?: string;
    css?: string;
}


interface MyTreeNode extends TreeNode {
    name: string;
    description?: string;
    image?: string;
    children: MyTreeNode[];
}