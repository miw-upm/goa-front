interface DocumentFormat {
    icon: string;
    previewType?: string;
}

const formats = new Map<string, DocumentFormat>();

function register(extensions: string[], icon: string, previewType?: string): void {
    for (const extension of extensions) {
        formats.set(extension, {icon, previewType});
    }
}

register(['pdf'], 'picture_as_pdf', 'application/pdf');
register(['jpg', 'jpeg'], 'image', 'image/jpeg');
register(['png'], 'image', 'image/png');
register(['webp'], 'image', 'image/webp');
register(['tif', 'tiff', 'heic'], 'image');
register(['doc', 'docx', 'odt'], 'description');
register(['xls', 'xlsx', 'csv', 'ods'], 'table_chart');
register(['ppt', 'pptx', 'odp'], 'slideshow');
register(['txt', 'rtf', 'md'], 'article');
register(['eml', 'msg'], 'mail');

export const acceptedDocuments = Array.from(formats.keys(), extension => '.' + extension).join(',');

export function documentFormat(filename: string): DocumentFormat | undefined {
    const dot = filename.lastIndexOf('.');
    return dot > 0 ? formats.get(filename.slice(dot + 1).toLowerCase()) : undefined;
}
