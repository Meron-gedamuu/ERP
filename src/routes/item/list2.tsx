import React, { useState } from 'react';
import TableContainer from '@mui/material/TableContainer';
import {TreeItem} from '@mui/x-tree-view/TreeItem';
import {TreeView} from '@mui/x-tree-view/TreeView';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface Category {
  id: number;
  name: string;
  parent: number | null;
}

const categories: Category[] = [
  { id: 1, name: 'Category 1', parent: null },
  { id: 2, name: 'Category 2', parent: null },
  { id: 3, name: 'Subcategory 1-1', parent: 1 },
  { id: 4, name: 'Subcategory 1-2', parent: 1 },
  { id: 5, name: 'Subcategory 2-1', parent: 2 },
];

const CategoryTable: React.FC = () => {
  const [expanded, setExpanded] = useState<string[]>([]);

  const handleToggle = (nodeIds: string[]) => {
    setExpanded(nodeIds);
  };

  const renderCategories = (categories: Category[], parentId: number | null = null): React.ReactNode[] => (
    categories
      .filter(category => category.parent === parentId)
      .map(category => (
        <TreeItem
          key={category.id}
          nodeId={category.id.toString()}
          label={category.name}
          onLabelClick={() => handleToggle([category.id.toString()])}
        >
          {renderCategories(categories, category.id)}
        </TreeItem>
      ))
  );

  return (
    <TableContainer>
      <TreeView
        defaultCollapseIcon={<ExpandMoreIcon />}
        defaultExpandIcon={<ChevronRightIcon />}
        expanded={expanded}
      >
        {renderCategories(categories)}
      </TreeView>
    </TableContainer>
  );
};

export default CategoryTable;
