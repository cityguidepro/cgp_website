'use client'
import { SelectInput, useField } from '@payloadcms/ui'
import {
  regions,
  selection,
  validCoverage,
} from '../collections/directory/coverage'

export default function CoverageSelect({
  path,
  readOnly,
}: {
  path: string
  readOnly?: boolean
}) {
  const { value, setValue, showError, errorMessage } = useField<string>({
    path,
  })
  const legacy = value && !validCoverage(value)
  return (
    <div className="field-type select">
      <SelectInput
        name="coverage"
        path={path}
        label="服务覆盖范围"
        required
        hasMany
        isClearable
        isSortable={false}
        readOnly={readOnly}
        options={regions}
        value={legacy || !value ? [] : value.split('、')}
        placeholder="选择全国或一个以上省份、地区"
        description={
          legacy
            ? '原记录：' + value + '。发布前请重新选择。'
            : '可多选省份和地区。选择全国会替换已选省份，选择省份会取消全国。'
        }
        showError={showError}
        onChange={(items) =>
          setValue(
            selection(
              (Array.isArray(items) ? items : items ? [items] : []).map(
                (item) => String(item.value)
              )
            )
          )
        }
      />
      {showError && (
        <div role="alert">{errorMessage || '请选择服务覆盖范围'}</div>
      )}
    </div>
  )
}
