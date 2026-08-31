import React from 'react';
import { getStrivesTypes } from '@api';
import { ReactComponent } from '../ReactComponent';

interface StrivesTableProps {
  className?: string;
}

export const StrivesTable = ({ className }: StrivesTableProps) => {
  const strivesTypes = getStrivesTypes();

  return (
    <ReactComponent>
      <div className={className}>
        <table className="table table-bordered table-xtra-condensed">
          <thead>
            <tr>
              <th className="border-start">
                STRIVES Submission Type
              </th>
              <th className="text-center border-start border-end">
                Minimum Committee Members
              </th>
            </tr>
          </thead>
          <tbody>
            {strivesTypes.map(({ NAME, MINIMUM_COMMITTEE_MEMBERS, EXCEPTION }) => (
              <tr key={NAME}>
                <td className="border-start">
                  {NAME}
                </td>
                <td className="text-center border-start border-end">
                  {MINIMUM_COMMITTEE_MEMBERS}{EXCEPTION ? "*" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <span>* exceptions for external first author</span>
      </div>
    </ReactComponent>
  )
}
