import React from 'react';
import { getStrivesTypes } from '@api';
import { ReactComponent } from '../ReactComponent';

export const StrivesTable = ({ className }: { className?: string }) => {
  const strivesTypes = getStrivesTypes();

  const TableHeader = () => (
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
  )

  const TableRow = ({ name, minimumCommitteeMembers, exception }) => (
    <tr>
      <td key={name} className="border-start">
        {name}
      </td>
      <td className="text-center border-start border-end">
        {minimumCommitteeMembers}{exception ? "*" : ""}
      </td>
    </tr>
  )

  const Table = () => (
    <table className="table table-bordered table-xtra-condensed">
      <TableHeader />
      <tbody>
        {strivesTypes.map(({ NAME, MINIMUM_COMMITTEE_MEMBERS, EXCEPTION }) => (
          <TableRow key={NAME} name={NAME} minimumCommitteeMembers={MINIMUM_COMMITTEE_MEMBERS} exception={EXCEPTION} />
        ))}
      </tbody>
    </table>
  )

  return (
    <ReactComponent>
      <div className={className}>
        <Table />
        <span>* exceptions for external first author</span>
      </div>
    </ReactComponent>
  )
}

