import * as _ from "lodash";
import * as Excel from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const writeDataToExcelFileFunc = async (writeParams: {
    workSheetName: string;
    worksheetColumns: { key: string; header: string }[];
    data: { [key: string]: any }[];
    mutateData: Function;
}) => {
    const workbook = new Excel.Workbook();
    const worksheet = workbook.addWorksheet(writeParams.workSheetName);
    worksheet.columns = writeParams.worksheetColumns;
    writeParams.data.forEach((item) => {
        let modifiedItem: any;
        try {
            modifiedItem = writeParams.mutateData(item);
        } catch (error) {
            console.log(error);
            throw error;
        }
        worksheet.addRow(modifiedItem);
    });
    worksheet.columns.forEach((sheetColumn) => {
        sheetColumn.font = {
            size: 12,
        };
        sheetColumn.width = 20;
    });
    worksheet.getRow(1).font = {
        bold: true,
        size: 13,
    };
    worksheet.columns.forEach(function (column, i) {
        let maxLength = 0;
        column["eachCell"]({ includeEmpty: true }, function (cell) {
            var columnLength = cell.value ? cell.value.toString().length : 10;
            if (columnLength > maxLength) {
                maxLength = columnLength;
            }
        });
        column.width = maxLength + 10;
    });
    const fileName = `${writeParams.workSheetName}-${new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' })}.xlsx`;
    const dir = path.join('/tmp');
    const exportPath = path.join(dir, `${fileName}`);

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir);
    }

    try {
        await workbook.xlsx.writeFile(exportPath);
    } catch (error) {
        console.log(error);
        throw error;
    }

    return { workbook, exportPath };
};

export const exportDataToExcelFile = async (writeParams: {
    workSheetName: string;
    worksheetColumns: { key: string; header: string }[];
    data: { [key: string]: any }[];
    mutateData: Function;
}) => {
    const { exportPath } = await writeDataToExcelFileFunc({
        ...writeParams,
        workSheetName: `${writeParams.workSheetName}-${new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' })}`,
    });
    return exportPath.replace('/tmp/', '');
}

export const exportDataToPDF = async (jsonData: any, headerMapping, fileName: string, title: string) => {
    const PdfPrinter = require('pdfmake');
    const outputPath = `/tmp/${fileName}.pdf`;
    var fonts = {
        Helvetica: {
            normal: 'Helvetica',
            bold: 'Helvetica-Bold',
            italics: 'Helvetica-Oblique',
            bolditalics: 'Helvetica-BoldOblique'
        }
    };
    const printer = new PdfPrinter(fonts);

    const fieldKeys = headerMapping.map(item => item.key);

    const headerRow = headerMapping.map(item => {
        return { text: item.header, bold: true, alignment: 'left' };
    });

    const dataRows = jsonData.map(item => {
        return fieldKeys.map(key => {
            return {
                text: item[key] !== undefined ? item[key]?.toString() : '',
                alignment: 'left'
            };
        });
    });

    const tableBody = [headerRow, ...dataRows];

    const docDefinition = {
        pageSize: 'A4',
        pageOrientation: 'landscape',
        content: [
            { text: title, style: 'header' },
            {
                table: {
                    headerRows: 1,
                    body: tableBody
                }
            }
        ],
        styles: {
            header: {
                fontSize: 18,
                bold: true,
                alignment: 'center',
                margin: [0, 0, 0, 10]
            }
        },
        defaultStyle: {
            font: 'Helvetica'
        }
    };
    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    pdfDoc.pipe(fs.createWriteStream(outputPath));
    pdfDoc.end();
    console.log(`PDF created at ${outputPath}`);
    return outputPath.replace('/tmp/', '');
}

export const formatDate = (date: any, dateFormat: string = 'Pp') => {
    const locales = { fr };
    return format(new Date(date), dateFormat, {
        locale: locales.fr,
    });
};