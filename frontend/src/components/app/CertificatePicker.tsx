import { useState } from "react"
import { CERTIFICATE_MAX_MB, CERTIFICATE_TYPES } from "@shared/clinic-profile"
import { FileUp } from "lucide-react"

import type { useUploadCertificate } from "@/api/clinic-draft"
import { FileBox } from "@/components/app/FileBox"
import { ApiError } from "@/lib/api-client"
import type { CompleteProfileText } from "@/pages/complete-profile-text"

type CertificatePickerProps = {
  /** Name of the saved file. */
  savedName: string | null
  upload: ReturnType<typeof useUploadCertificate>
  /** The page is saving, so a new file has to wait. */
  isBlocked: boolean
  isMissing: boolean
  text: CompleteProfileText
}

/** The doctor's certificate. Uploads at once, so it is not lost when the page closes. */
export function CertificatePicker({
  savedName,
  upload,
  isBlocked,
  isMissing,
  text,
}: CertificatePickerProps) {
  const [fileError, setFileError] = useState<string>()

  function choose(file: File) {
    if (isBlocked || upload.isPending) return
    upload.reset()
    const problem = getFileError(file, text)
    setFileError(problem)
    if (!problem) upload.mutate(file)
  }

  const uploadError = upload.error && getUploadError(upload.error, text)
  const missingError =
    isMissing && !upload.isPending ? text.certificateError : undefined

  return (
    <div>
      <p className="mb-1 type-label">{text.certificate}</p>
      <FileBox
        name="certificate"
        accept={CERTIFICATE_TYPES}
        label={text.certificateLabel}
        fileName={upload.isPending ? upload.variables.name : savedName}
        icon={FileUp}
        emptyTitle={text.addCertificate}
        emptyDetail={text.certificateTypes}
        chosenDetail={upload.isPending ? text.uploading : text.tapToChange}
        error={fileError ?? uploadError ?? missingError}
        onFileChoose={choose}
      />
    </div>
  )
}

/** Found at once, so nobody waits for an upload that cannot work. */
function getFileError(
  { size, type }: File,
  text: CompleteProfileText
): string | undefined {
  // Some phones do not tell the type. Then the server decides.
  if (type !== "" && !CERTIFICATE_TYPES.includes(type)) {
    return text.certificateUnreadable
  }
  return size > CERTIFICATE_MAX_MB * 1024 * 1024
    ? text.certificateTooLarge(CERTIFICATE_MAX_MB)
    : undefined
}

function getUploadError(error: Error, text: CompleteProfileText): string {
  return error instanceof ApiError && error.code === "IMAGE_NOT_VALID"
    ? text.certificateUnreadable
    : text.uploadFailed
}
