import React from 'react';
import AddSubModule from './AddSubModule';

export default function SubtractionModule(props) {
  return <AddSubModule {...props} mode="subtract" />;
}
