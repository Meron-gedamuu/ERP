const createCategoryTree = (data:any) => {
    const tree:any = [];
    const nodes:any = {};

    data?.forEach((node:any) => {
      const { code, description, parent, isActive, remark } = node;
      nodes[code] = { 
        code,
        key:code,
        description,
        parent,
        isActive,
        remark,
        subcategories: [] };
    });
    data?.forEach((node:any) => {
      const childNode = nodes[node.code];
      if (node.parent === null) {
        // this is the root node
        tree.push(childNode);
      } else {
        // this is a child node
        const parentNode = nodes[node.parent];
        parentNode?.subcategories?.push(childNode);
      }
    });
    return tree
}
export default createCategoryTree