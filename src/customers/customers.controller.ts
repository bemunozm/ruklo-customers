import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Customer } from '@prisma/client';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { SearchCustomersDto } from './dto/search-customers.dto';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post()
  create(@Body() dto: CreateCustomerDto): Promise<Customer> {
    return this.customers.create(dto);
  }

  @Get()
  search(@Query() query: SearchCustomersDto): Promise<Customer[]> {
    return this.customers.search(query);
  }
}
